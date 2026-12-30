"use client";

import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/SiteDataProvider";
import { telHref } from "@/lib/siteDefaults";

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let turnstileScript; // shared promise so the script loads once
const loadTurnstile = () =>
  (turnstileScript ||= new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = document.createElement("script");
    s.src = TURNSTILE_SRC;
    s.async = true;
    s.onload = () => resolve(window.turnstile);
    s.onerror = () => { turnstileScript = null; reject(new Error("turnstile")); };
    document.head.appendChild(s);
  }));

const ContactForm = ({ turnstileKey = "" }) => {
  const phone = useSite().settings.phonePrimary;
  const tel = telHref(phone);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", message: "", website: "" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  // Signed "form opened" token — lets the server tell real visitors from bots.
  const token = useRef("");
  const loadToken = () =>
    fetch("/api/contact", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { token.current = d.token || ""; })
      .catch(() => {});
  useEffect(() => { loadToken(); }, []);

  // Cloudflare Turnstile: invisible for most visitors, shows a checkbox only when needed.
  const cfBox = useRef(null);
  const cfWidget = useRef(null);
  const cfToken = useRef("");
  const [cfFailed, setCfFailed] = useState(false);
  useEffect(() => {
    if (!turnstileKey) return;
    let cancelled = false;
    loadTurnstile()
      .then((ts) => {
        if (cancelled || !cfBox.current || cfWidget.current !== null) return;
        cfWidget.current = ts.render(cfBox.current, {
          sitekey: turnstileKey,
          action: "contact",
          appearance: "interaction-only",
          theme: "light",
          size: "flexible",
          callback: (t) => { cfToken.current = t; setCfFailed(false); },
          "expired-callback": () => { cfToken.current = ""; },
          "error-callback": () => { cfToken.current = ""; setCfFailed(true); },
        });
      })
      .catch(() => setCfFailed(true));
    return () => {
      cancelled = true;
      if (cfWidget.current !== null) window.turnstile?.remove(cfWidget.current);
      cfWidget.current = null;
    };
  }, [turnstileKey]);
  const resetCf = () => {
    cfToken.current = "";
    if (cfWidget.current !== null) window.turnstile?.reset(cfWidget.current);
  };

  const validate = () => {
    const e = {};
    if (!formData.name.trim()) e.name = "Name is required.";
    if (!formData.email.trim()) {
      e.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      e.email = "Please enter a valid email.";
    }
    if (!formData.message.trim()) e.message = "Message is required.";
    return e;
  };

  const handleChange = (ev) => {
    setFormData({ ...formData, [ev.target.name]: ev.target.value });
    if (errors[ev.target.name]) setErrors({ ...errors, [ev.target.name]: "" });
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    if (turnstileKey && !cfToken.current) {
      setSendError(cfFailed ? "The security check couldn't load." : "One moment — we're checking you're not a robot. Press Send again in a second.");
      return;
    }
    setSending(true);
    setSendError("");
    try {
      if (!token.current) await loadToken();
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, formToken: token.current, cfToken: cfToken.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "We couldn't send your message.");
      setSubmitted(true);
      setFormData({ name: "", email: "", phone: "", message: "", website: "" });
      loadToken();
    } catch (err) {
      setSendError(err.message || "We couldn't send your message.");
      resetCf(); // Turnstile tokens are single-use
    } finally {
      setSending(false);
    }
  };

  if (submitted) {
    return (
      <div className="lx-sent" role="status">
        <i className="fas fa-check-circle" />
        <h4>Message Sent!</h4>
        <p>
          Thank you for reaching out. We&apos;ll get back to you shortly. Or call us at{" "}
          <a href={tel}>{phone}</a>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-lg-12">
          <div className="form-clt">
            <input type="text" name="name" id="name" placeholder="Your Name *" value={formData.name} onChange={handleChange} aria-label="Your name" aria-required="true" />
            <div className="icon"><i className="fal fa-user" /></div>
            {errors.name && <span style={{ color: "var(--red-400)", fontSize: "0.8rem" }}>{errors.name}</span>}
          </div>
        </div>
        <div className="col-lg-12">
          <div className="form-clt">
            <input type="email" name="email" id="email" placeholder="Email Address *" value={formData.email} onChange={handleChange} aria-label="Your email address" aria-required="true" />
            <div className="icon"><i className="fal fa-envelope" /></div>
            {errors.email && <span style={{ color: "var(--red-400)", fontSize: "0.8rem" }}>{errors.email}</span>}
          </div>
        </div>
        <div className="col-lg-12">
          <div className="form-clt">
            <input type="tel" name="phone" id="phone" placeholder="Phone Number (optional)" value={formData.phone} onChange={handleChange} aria-label="Your phone number" />
            <div className="icon"><i className="fal fa-phone" /></div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="form-clt-big form-clt">
            <textarea name="message" id="message" placeholder="Your Message *" value={formData.message} onChange={handleChange} aria-label="Your message" aria-required="true" />
            <div className="icon"><i className="fal fa-edit" /></div>
            {errors.message && <span style={{ color: "var(--red-400)", fontSize: "0.8rem" }}>{errors.message}</span>}
          </div>
        </div>
        <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
          <label htmlFor="website">Leave this field empty</label>
          <input type="text" name="website" id="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange} />
        </div>
        {turnstileKey && (
          <div className="col-lg-12 lx-turnstile-col">
            <div ref={cfBox} className="lx-turnstile" />
          </div>
        )}
        {sendError && (
          <div className="col-lg-12">
            <p role="alert" style={{ color: "var(--red-400)", fontSize: "0.88rem", margin: 0 }}>
              {sendError} Please call us at <a href={tel} style={{ color: "var(--gilt-600)", fontWeight: 600 }}>{phone}</a>.
            </p>
          </div>
        )}
        <div className="col-lg-12">
          <button
            type="submit"
            disabled={sending}
            className="kw-btn kw-btn-fill"
            style={{ width: "100%", justifyContent: "center", border: 0, cursor: sending ? "default" : "pointer", opacity: sending ? 0.7 : 1 }}
          >
            <i className={sending ? "fas fa-spinner fa-spin" : "fas fa-paper-plane"} /> {sending ? "Sending…" : "Send Message"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ContactForm;
