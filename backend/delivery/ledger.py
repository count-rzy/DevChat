"""All callers hold the conversation lock through publication and outer COMMIT."""
from .guards import require
from .models import Claim, Entry
from .protocol import payload_digest


def receipt(entry):
    return {
        "op": entry.op, "kind": entry.kind, "base": entry.base,
        "epoch": entry.base + int(entry.kind == "commit"),
        "state": entry.state, "digest": entry.digest or None, "id": entry.sequence,
    }


def allocate(group):
    # The conversation lock protects this counter, including tombstones.
    require(group.allocated < 100000, "ledger_full", 409)
    group.allocated += 1
    group.save(update_fields=["allocated"])


def publish(group, entry):
    group.cursor += 1
    group.epoch += int(entry.kind == "commit")
    group.save(update_fields=["cursor", "epoch"])
    entry.state = "published"
    entry.sequence = group.cursor
    entry.save()
    return receipt(entry)


def transition(group, device, action, data):
    kind = "message" if action in ("message", "message-status") else "commit"
    entries = Entry.objects.filter(group=group)
    prior = Entry.objects.filter(device=device, op=data["op"]).first()
    if prior:
        require(prior.group_id == group.pk and prior.kind == kind, "operation_conflict", 409)
    if action in ("message-status", "reservation"):
        return receipt(prior) if prior else {"op": data["op"], "state": "absent"}
    if action == "activate":
        require(prior and prior.digest == data["digest"] and prior.state != "aborted",
                "reservation_mismatch", 409)
        if prior.state == "published":
            return receipt(prior)
        require(prior.base == group.epoch, "epoch_conflict", 409)
        return publish(group, prior)

    base = data["base"]
    if prior:
        require(prior.base == base, "operation_conflict", 409)
    if action == "abort":
        if prior:
            require(prior.state != "published" and (prior.digest or None) == data["digest"],
                    "reservation_mismatch", 409)
            if prior.state == "prepared":
                require(base == group.epoch, "epoch_conflict", 409)
                prior.state = "aborted"
                prior.payload = None
                prior.save(update_fields=["state", "payload"])
            return receipt(prior)
        # An absent status cannot release the local intent. Fence a delayed prepare.
        require(data["digest"] is None and base <= group.epoch, "reservation_mismatch", 409)
        allocate(group)
        return receipt(Entry.objects.create(
            group=group, device=device, kind=kind, op=data["op"], base=base, digest="", state="aborted"
        ))

    payload = data["payload"]
    digest = payload_digest(kind, group.pk, base, payload)
    if prior:
        require(prior.digest == digest and prior.payload == payload, "operation_conflict", 409)
        return receipt(prior)
    require(not entries.filter(state="prepared").exists(), "transition_pending", 423)
    require(group.epoch == base, "epoch_conflict", 409)
    if base == 0:
        require(kind == "commit" and group.initiator_id == device.pk and
                Claim.objects.filter(group=group, device=device).exists(), "creation_required", 409)
    allocate(group)
    entry = Entry(group=group, device=device, op=data["op"], base=base,
                  digest=digest, payload=payload, kind=kind)
    if kind == "message":
        return publish(group, entry)
    entry.state = "prepared"
    entry.save()
    return receipt(entry)


def sync(group, device, action, data):
    own = "initiator_ack" if group.initiator_id == device.pk else "peer_ack"
    other = "peer_ack" if own == "initiator_ack" else "initiator_ack"
    if action == "ack":
        through = data["through"]
        require(through <= group.cursor, "invalid_cursor", 409)
        if through > getattr(group, own):
            setattr(group, own, through)
            group.save(update_fields=[own])
        return {"through": getattr(group, own)}
    after = data["after"]
    require(after <= group.cursor, "invalid_cursor", 409)
    entries = Entry.objects.filter(group=group)
    rows = entries.filter(sequence__gt=after, state="published").select_related("device").order_by("sequence")
    events = [
        {**receipt(row), "sender": row.device.owner_id, "identity": row.device.identity,
         "payload": row.payload}
        for row in rows[:16]
    ]
    return {
        "events": events, "head": group.cursor, "pending": entries.filter(state="prepared").exists(),
        "through": getattr(group, own), "peer_through": getattr(group, other),
    }
