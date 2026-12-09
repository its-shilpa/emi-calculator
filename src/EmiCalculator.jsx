import { useMemo, useState } from "react";
import { calculateEmi, validate } from "./emi.js";

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function EmiCalculator() {
  const [form, setForm] = useState({ amount: "500000", rate: "10.5", tenure: "5", tenureUnit: "years" });
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => validate(form), [form]);
  const isValid = Object.keys(errors).length === 0;

  // Recalculate live whenever inputs are valid
  const result = useMemo(() => {
    if (!isValid) return null;
    const months = form.tenureUnit === "years" ? Number(form.tenure) * 12 : Number(form.tenure);
    return { ...calculateEmi(Number(form.amount), Number(form.rate), months), months };
  }, [form, isValid]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));
  const showError = (field) => touched[field] && errors[field];

  const switchUnit = (unit) => {
    if (unit === form.tenureUnit) return;
    const t = Number(form.tenure);
    let tenure = form.tenure;
    if (form.tenure !== "" && Number.isFinite(t)) {
      tenure = unit === "months" ? String(t * 12) : String(Math.max(1, Math.round(t / 12)));
    }
    setForm((f) => ({ ...f, tenureUnit: unit, tenure }));
  };

  const interestShare = result ? (result.totalInterest / result.totalPayment) * 100 : 0;

  return (
    <main className="emi">
      <header className="emi__header">
        <div className="emi__logo" aria-hidden="true">₹</div>
        <div>
          <h1>Loan EMI Calculator</h1>
          <p className="emi__subtitle">Plan your monthly repayments in seconds</p>
        </div>
      </header>

      <form className="emi__form" onSubmit={(e) => e.preventDefault()} noValidate>
        <Field
          id="amount" label="Loan amount (₹)" prefix="₹" value={form.amount}
          onChange={update("amount")} onBlur={blur("amount")} error={showError("amount")}
          inputMode="numeric" placeholder="e.g. 500000"
        />
        <Field
          id="rate" label="Interest rate (% per year)" suffix="%" value={form.rate}
          onChange={update("rate")} onBlur={blur("rate")} error={showError("rate")}
          inputMode="decimal" step="0.01" placeholder="e.g. 10.5"
        />

        <div className="emi__field">
          <div className="emi__label-row">
            <label htmlFor="tenure">Tenure</label>
            <div className="emi__toggle" role="group" aria-label="Tenure unit">
              {["years", "months"].map((u) => (
                <button key={u} type="button" aria-pressed={form.tenureUnit === u}
                  className={form.tenureUnit === u ? "is-active" : ""} onClick={() => switchUnit(u)}>
                  {u[0].toUpperCase() + u.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <InputBox
            id="tenure" value={form.tenure} onChange={update("tenure")} onBlur={blur("tenure")}
            error={showError("tenure")} suffix={form.tenureUnit} inputMode="numeric"
          />
          {showError("tenure") && <p id="tenure-error" className="emi__error" role="alert">{errors.tenure}</p>}
        </div>
      </form>

      <section className="emi__result" aria-live="polite">
        {result ? (
          <>
            <div className="emi__primary">
              <span>Monthly EMI</span>
              <strong>{inr(result.emi)}</strong>
            </div>
            <dl className="emi__breakdown">
              <div>
                <dt><i className="emi__dot emi__dot--principal" aria-hidden="true" />Principal</dt>
                <dd>{inr(Number(form.amount))}</dd>
              </div>
              <div>
                <dt><i className="emi__dot emi__dot--interest" aria-hidden="true" />Total interest</dt>
                <dd>{inr(result.totalInterest)}</dd>
              </div>
              <div className="is-total"><dt>Total payable</dt><dd>{inr(result.totalPayment)}</dd></div>
            </dl>
            <div className="emi__bar" aria-hidden="true">
              <span style={{ width: `${100 - interestShare}%` }} />
            </div>
            <p className="emi__note">
              Over {result.months} months, interest is {interestShare.toFixed(1)}% of what you repay.
            </p>
          </>
        ) : (
          <p className="emi__placeholder">Fix the highlighted fields to see your EMI.</p>
        )}
      </section>
    </main>
  );
}

function InputBox({ id, error, prefix, suffix, ...props }) {
  return (
    <div className={`emi__input${error ? " has-error" : ""}`}>
      {prefix && <span className="emi__affix">{prefix}</span>}
      <input id={id} type="number" aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined} {...props} />
      {suffix && <span className="emi__affix">{suffix}</span>}
    </div>
  );
}

function Field({ id, label, error, ...props }) {
  return (
    <div className="emi__field">
      <label htmlFor={id}>{label}</label>
      <InputBox id={id} error={error} {...props} />
      {error && <p id={`${id}-error`} className="emi__error" role="alert">{error}</p>}
    </div>
  );
}
