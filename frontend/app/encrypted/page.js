"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useAuth } from "../lib/auth-context";
import { getCsrfToken, request } from "../lib/auth";
import { getPreferredLanguage, subscribeToLanguage, translations } from "../lib/translations";
import { openConversation } from "../lib/e2ee/adapter.mjs";
import styles from "../auth.module.css";

export default function EncryptedConversation() {
  const { user } = useAuth();
  const language = useSyncExternalStore(subscribeToLanguage, getPreferredLanguage, () => "en");
  const t = translations[language].encrypted;
  if (process.env.NEXT_PUBLIC_DEVCHAT_E2EE !== "isolated") return null;
  return user ? <Session key={user.id} user={user} t={t} /> : <p>{t.login}</p>;
}

function Session({ user, t }) {
  const client = useRef(null);
  const [data, setData] = useState(null);
  const [partner, setPartner] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [older, setOlder] = useState([]);
  useEffect(() => {
    const reload = event => { if (event.persisted) window.location.reload(); };
    window.addEventListener("pageshow", reload);
    return () => window.removeEventListener("pageshow", reload);
  }, []);

  async function run(operation) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      setData(await operation());
      setOlder([]);
    } catch (failure) {
      let code = failure.message;
      if (client.current) {
        try {
          const view = await client.current.view();
          setData(view);
          code = view.blockReason ?? code;
        } catch (readError) {
          setData(null);
          code = readError.message || "storage";
        }
      }
      setError(Object.hasOwn(t.errors, code) ? code : "blocked");
    } finally {
      setBusy(false);
    }
  }

  function enter(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = new FormData(form);
    form.reset();
    run(async () => {
      const conversation = Number(new URLSearchParams(window.location.search).get("conversation"));
      if (!Number.isSafeInteger(conversation) || conversation < 1) throw Error("blocked");
      const result = await request("/conversations/" + conversation + "/");
      const peer = result.conversation.other_user;
      setPartner(peer.username);
      client.current = await openConversation({
        account: user.id, peer: peer.id, conversation, csrf: await getCsrfToken(),
        passphrase: input.get("passphrase"), password: input.get("password"),
        register: input.has("register"),
      });
      const view = await client.current.view();
      if (view.blockReason) throw new Error(view.blockReason);
      return view.group ? client.current.resume() : view;
    });
  }

  function submit(event, method) {
    event.preventDefault();
    const input = event.currentTarget.elements.value;
    const value = input.value;
    input.value = "";
    run(() => client.current[method](value));
  }

  const list = [...older, ...(data?.messages || [])];
  return <main className={styles.screen}>
    <section className={styles.card} style={{width: "min(100%, 40rem)", margin: "auto", overflowWrap: "anywhere"}}>
      <p className={styles.eyebrow}>{t.title}</p>
      <h1>@{user.username}{partner && " · @" + partner}</h1>
      <p className={styles.description}>{t.scope}</p>
      {error && <p className={styles.error} role="alert" data-error={error}>{t.errors[error]}</p>}
      {!data ? <form className={styles.form} onSubmit={enter} autoComplete="off">
        <label>{t.passphrase}<input required minLength={12} name="passphrase" type="password" autoComplete="off" /></label>
        <label>{t.password}<input name="password" type="password" autoComplete="off" /></label>
        <label><input name="register" type="checkbox" style={{width: 20, minHeight: 20}}/>{t.register}</label>
        <button disabled={busy} className={styles.submit} id="unlock">{t.unlock}</button>
      </form> : <div className={styles.form} aria-busy={busy}>
        {!data.group ? <>
          <p>{t.warning}</p>
          <button id="initialize" disabled={busy} className={styles.submit}
            onClick={() => run(() => client.current.initialize())}>{t.initialize}</button>
        </> : <>
          <p data-epoch={data.epoch} data-cursor={data.cursor}>{t.epoch} {data.epoch}</p>
          {data.fingerprint && <label>{t.mine}<code id="fingerprint">{data.fingerprint}</code></label>}
          {data.fingerprint && !data.verified && <form className={styles.form} onSubmit={e => submit(e, "verify")}>
            <label>{t.compare}<input name="value" required autoComplete="off" spellCheck={false} /></label>
            <button disabled={busy} id="verify" className={styles.submit}>{t.verify}</button>
          </form>}
          {data.verified && <>
            <p id="verified">{t.verified}</p>
            {list[0]?.id > 1 && <button disabled={busy} className={styles.submit} onClick={async () => {
              setBusy(true);
              try {
                const page = await client.current.view(list[0].id);
                setOlder([...page.messages, ...older]);
              } catch { setError("blocked"); } finally { setBusy(false); }
            }}>{t.older}</button>}
            <ol>{list.map(row => <li key={row.id} style={{whiteSpace: "pre-wrap"}}>
              <strong>@{row.sender === user.id ? user.username : partner}</strong> <span>{row.content}</span>
            </li>)}</ol>
            <form className={styles.form} onSubmit={e => submit(e, "send")}>
              <label>{t.message}<input required name="value" autoComplete="off" spellCheck={false}
                disabled={busy || data.pending} /></label>
              <button disabled={busy || data.pending} id="send" className={styles.submit}>{t.send}</button>
            </form>
            <button id="rotate" disabled={busy || data.pending} className={styles.submit}
              onClick={() => run(() => client.current.rotate())}>{t.rotate}</button>
          </>}
          {data.pending && <p id="pending">{t.pending}</p>}
          {data.canRecheck && <button id="recheck" disabled={busy} className={styles.submit}
            onClick={() => run(() => client.current.recheck())}>{t.recheck}</button>}
          <button id="resume" disabled={busy || data.quarantined} className={styles.submit}
            onClick={() => run(() => client.current.resume())}>{t.sync}</button>
        </>}
        <button className={styles.submit} onClick={() => window.location.reload()}>{t.lock}</button>
      </div>}
    </section>
  </main>;
}
