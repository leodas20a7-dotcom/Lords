import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { getSession } from '@/lib/auth';
import { getSnapshot, submitKyc } from '@/lib/bank-service';
import type { KycState } from '@/lib/types';
import * as s from '@/styles/onboarding.css';

const TOTAL_STEPS = 6;
const GENDERS = ['Male', 'Female', 'Other'];
const OCCUPATIONS = ['Salaried', 'Self-Employed', 'Business', 'Student', 'Freelancer'];
const INCOMES = ['Under ₹5L', '₹5L – ₹10L', '₹10L – ₹25L', 'Above ₹25L'];

function OtpInputs({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  return (
    <div className={s.otpRow} role="group" aria-label="6-digit OTP">
      {value.map((digit, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          className={s.otpBox}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, '').slice(-1);
            const next = [...value];
            next[i] = d;
            onChange(next);
            if (d && i < 5) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !value[i] && i > 0) {
              refs.current[i - 1]?.focus();
            }
          }}
          aria-label={`OTP digit ${i + 1}`}
        />
      ))}
    </div>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState<'next' | 'back'>('next');
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState<KycState | null>(null);

  // Collected progressively across 6 screens
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [mobileOtp, setMobileOtp] = useState(['', '', '', '', '', '']);
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [pan, setPan] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [aadhaarOtp, setAadhaarOtp] = useState(['', '', '', '', '', '']);
  const [occupation, setOccupation] = useState('');
  const [incomeRange, setIncomeRange] = useState('');
  const [selfieCaptured, setSelfieCaptured] = useState(false);

  useEffect(() => {
    const sess = getSession();
    if (!sess) {
      router.replace('/auth?mode=login');
      return;
    }
    setFullName(sess.name);
    getSnapshot().then((snap) => {
      if (snap.kyc.status === 'verified') {
        setCompleted(snap.kyc);
      }
      setReady(true);
    });
  }, [router]);

  const goTo = (next: number) => {
    setError(null);
    setDir(next >= step ? 'next' : 'back');
    setStep(next);
  };

  const handleNext = async () => {
    setError(null);
    if (step === 1) {
      if (mobile.replace(/\D/g, '').length !== 10) {
        return setError('Enter a 10-digit mobile number (any dummy number for sandbox).');
      }
      if (mobileOtp.join('').length !== 6) {
        return setError('Enter any 6 digits as mock OTP (e.g. 123456).');
      }
      return goTo(2);
    }
    if (step === 2) {
      if (!dob) return setError('Please select your date of birth.');
      if (!gender) return setError('Please select your gender.');
      return goTo(3);
    }
    if (step === 3) {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan.trim().toUpperCase())) {
        return setError('PAN format should be ABCDE1234F (use a fake sandbox PAN).');
      }
      return goTo(4);
    }
    if (step === 4) {
      if (aadhaar.replace(/\D/g, '').length !== 12) {
        return setError('Enter 12 digits for Aadhaar (use a fake sandbox number).');
      }
      if (aadhaarOtp.join('').length !== 6) {
        return setError('Enter any 6 digits for mock Aadhaar OTP.');
      }
      return goTo(5);
    }
    if (step === 5) {
      if (!occupation) return setError('Tap an occupation to continue.');
      if (!incomeRange) return setError('Tap an annual income range to continue.');
      return goTo(6);
    }
    if (step === 6) {
      if (!selfieCaptured) {
        return setError('Tap "Capture Selfie" to finish verification.');
      }
      try {
        const result = await submitKyc({
          fullName,
          mobile,
          dob,
          gender,
          occupation,
          incomeRange,
          pan,
          aadhaar,
          selfieCaptured: true,
        });
        setCompleted(result);
      } catch (err) {
        setError((err as Error).message);
      }
    }
  };

  if (!ready) {
    return (
      <div className={s.page}>
        <div className={s.stage}>Loading…</div>
      </div>
    );
  }

  const pct = completed ? 100 : Math.round((step / TOTAL_STEPS) * 100);

  return (
    <>
      <Head>
        <title>Verify Account · Lords</title>
      </Head>

      <div className={s.page}>
        <header className={s.topbar}>
          <Link href="/dashboard" className={s.brand}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect width="24" height="24" rx="7" fill="rgba(255,255,255,0.2)" />
              <path d="M8 6.5h2.8v8.4H16.5V17.5H8V6.5Z" fill="#ffffff" />
            </svg>
            <span>Lords</span>
          </Link>
          <Link href="/dashboard" className={s.skipLink}>
            {completed ? 'Dashboard →' : 'Skip for now'}
          </Link>
        </header>

        {!completed && (
          <div className={s.progressWrap}>
            <div className={s.progressMeta}>
              <span>{`Step ${step} of ${TOTAL_STEPS}`}</span>
              <span>{pct}%</span>
            </div>
            <div className={s.progressTrack}>
              <div className={s.progressFill} style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        <main className={s.stage}>
          <div className={s.card}>
            {completed ? (
              <div className={s.stepForward} style={{ textAlign: 'center' }}>
                <div className={s.selfieStage} style={{ height: '84px', width: '84px', margin: '0 auto 10px' }}>
                  <div className={s.selfieDone} style={{ width: '72px', height: '72px' }}>
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m5 13 4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <span className={s.eyebrow}>Full KYC Verified</span>
                <h1 className={s.question}>You&apos;re all set, {completed.fullName.split(' ')[0]}!</h1>
                <p className={s.hint} style={{ marginBottom: '12px' }}>
                  Full Prepaid Card limits and FD savings are now unlocked. All IDs are safely masked.
                </p>
                <div className={s.summaryGrid}>
                  <div className={s.summaryRow}><span>Mobile</span><code>{completed.mobileLast4 ? `+91 ******${completed.mobileLast4}` : 'Verified'}</code></div>
                  <div className={s.summaryRow}><span>Masked PAN</span><code>{completed.panMasked || '—'}</code></div>
                  <div className={s.summaryRow}><span>Aadhaar</span><code>{completed.aadhaarLast4 ? `XXXX XXXX ${completed.aadhaarLast4}` : '—'}</code></div>
                  {completed.occupation && <div className={s.summaryRow}><span>Profile</span><strong>{completed.occupation} · {completed.incomeRange}</strong></div>}
                </div>
                <div className={s.actions} style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className={s.btnBack}
                    onClick={() => { setCompleted(null); setStep(1); setSelfieCaptured(false); }}
                  >
                    Redo KYC
                  </button>
                  <Link href="/dashboard" className={s.btnNext} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    Go to Dashboard &rarr;
                  </Link>
                </div>
              </div>
            ) : (
              <div key={step} className={dir === 'next' ? s.stepForward : s.stepBack}>
                {step === 1 && (
                  <>
                    <span className={s.eyebrow}>Step 1 · Quick verify</span>
                    <h1 className={s.question}>What&apos;s your mobile number?</h1>
                    <p className={s.hint}>Used to link your UPI ID and instant alerts. Enter any 10 digits + any 6-digit mock OTP.</p>
                    <input
                      className={s.bigInput}
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    />
                    <OtpInputs value={mobileOtp} onChange={setMobileOtp} />
                  </>
                )}

                {step === 2 && (
                  <>
                    <span className={s.eyebrow}>Step 2 · Basic profile</span>
                    <h1 className={s.question}>When is your birthday?</h1>
                    <p className={s.hint}>Must match your PAN record.</p>
                    <input
                      className={s.bigInput}
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                    />
                    <div style={{ marginTop: '18px', fontSize: '0.84rem', fontWeight: 600, color: '#374151' }}>Gender</div>
                    <div className={s.chipGrid}>
                      {GENDERS.map((g) => (
                        <button
                          key={g}
                          type="button"
                          className={gender === g ? s.chipActive : s.chip}
                          onClick={() => setGender(g)}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <span className={s.eyebrow}>Step 3 · Identity</span>
                    <h1 className={s.question}>Enter your PAN number</h1>
                    <p className={s.hint}>We mask it immediately after verification (e.g. <code>ABCDE****F</code>).</p>
                    <input
                      className={s.bigInput}
                      type="text"
                      maxLength={10}
                      placeholder="ABCDE1234F"
                      value={pan}
                      onChange={(e) => setPan(e.target.value.toUpperCase())}
                      style={{ letterSpacing: '0.08em' }}
                    />
                  </>
                )}

                {step === 4 && (
                  <>
                    <span className={s.eyebrow}>Step 4 · Aadhaar e-KYC</span>
                    <h1 className={s.question}>Verify with Aadhaar</h1>
                    <p className={s.hint}>Enter 12 dummy digits + any 6-digit mock OTP. Only the last 4 digits are kept.</p>
                    <input
                      className={s.bigInput}
                      type="text"
                      inputMode="numeric"
                      maxLength={12}
                      placeholder="12-digit Aadhaar (dummy)"
                      value={aadhaar}
                      onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ''))}
                      style={{ letterSpacing: '0.08em' }}
                    />
                    <OtpInputs value={aadhaarOtp} onChange={setAadhaarOtp} />
                  </>
                )}

                {step === 5 && (
                  <>
                    <span className={s.eyebrow}>Step 5 · Quick tap</span>
                    <h1 className={s.question}>Tell us a little about you</h1>
                    <p className={s.hint}>Just tap — no typing required.</p>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#374151' }}>Occupation</div>
                    <div className={s.chipGrid} style={{ marginBottom: '18px' }}>
                      {OCCUPATIONS.map((o) => (
                        <button key={o} type="button" className={occupation === o ? s.chipActive : s.chip} onClick={() => setOccupation(o)}>
                          {o}
                        </button>
                      ))}
                    </div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#374151' }}>Annual Income</div>
                    <div className={s.chipGrid}>
                      {INCOMES.map((inc) => (
                        <button key={inc} type="button" className={incomeRange === inc ? s.chipActive : s.chip} onClick={() => setIncomeRange(inc)}>
                          {inc}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {step === 6 && (
                  <div style={{ textAlign: 'center' }}>
                    <span className={s.eyebrow}>Step 6 · Final step</span>
                    <h1 className={s.question}>Quick selfie check</h1>
                    <p className={s.hint} style={{ marginBottom: '8px' }}>Confirms it&apos;s really you — simulated locally in your browser.</p>
                    <div className={s.selfieStage}>
                      {!selfieCaptured && <div className={s.selfieRing} aria-hidden="true" />}
                      <div className={selfieCaptured ? s.selfieDone : s.selfieCircle}>
                        {selfieCaptured ? (
                          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m5 13 4 4L19 7" />
                          </svg>
                        ) : (
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                            <circle cx="12" cy="13" r="3" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={selfieCaptured ? s.btnBack : s.chipActive}
                      style={{ height: '42px', padding: '0 22px', borderRadius: '999px' }}
                      onClick={() => setSelfieCaptured((v) => !v)}
                    >
                      {selfieCaptured ? 'Retake Selfie' : 'Capture Selfie'}
                    </button>
                  </div>
                )}

                {error && <div className={s.errorText} role="alert">{error}</div>}

                <div className={s.actions}>
                  {step > 1 ? (
                    <button type="button" className={s.btnBack} onClick={() => goTo(step - 1)}>
                      &larr; Back
                    </button>
                  ) : (
                    <span />
                  )}
                  <button type="button" className={s.btnNext} onClick={handleNext}>
                    {step === TOTAL_STEPS ? 'Finish Verification' : 'Continue →'}
                  </button>
                </div>

                <div className={s.safeNote}>Sandbox demo · Do NOT enter real PAN, Aadhaar, or mobile numbers.</div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
