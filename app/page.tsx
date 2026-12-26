"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  CircleHelp,
  Clipboard,
  ExternalLink,
  Eye,
  FileSearch,
  Fingerprint,
  LockKeyhole,
  Menu,
  MessageSquareText,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";

type Level = "Low" | "Moderate" | "High";
type Finding = { title: string; detail: string; phrase?: string; points: number };
type Assessment = { score: number; level: Level; summary: string; findings: Finding[]; actions: string[] };

const samples = [
  {
    label: "Inheritance offer",
    text: "I am contacting you regarding an inheritance of $4,500,000 left by a distant relative. You have been selected as the beneficiary. Kindly keep this strictly confidential and send a $250 processing fee today so the funds can be released.",
  },
  {
    label: "Travel emergency",
    text: "My love, I am stranded at the airport and my wallet has been stolen. Please send me money for a ticket immediately. I cannot call right now. Keep this between us until I get home.",
  },
  {
    label: "Cash flip",
    text: "Send $100 to my Cash App and I will flip it into $1,000 in 20 minutes. Limited slots. Pay now to secure your spot. No refunds after the transfer.",
  },
];

const rules: Array<{ title: string; detail: string; points: number; pattern: RegExp; phrase?: string }> = [
  {
    title: "Urgency or pressure to act",
    detail: "The sender is pushing you to act quickly instead of giving you time to verify the request.",
    points: 20,
    pattern: /\b(urgent|immediately|right now|today only|act now|limited time|before it is too late|within \d+ hours|quickly)\b/i,
  },
  {
    title: "Upfront payment or release fee",
    detail: "A request for money before receiving a prize, inheritance, job, contract or other promised benefit is a common advance-fee tactic.",
    points: 30,
    pattern: /\b(processing fee|release fee|clearance fee|activation fee|customs fee|pay (?:a |the )?(?:fee|tax|charge)|send (?:me )?\$?\d+|transfer (?:a |the )?(?:fee|deposit))\b/i,
  },
  {
    title: "Unusually large or guaranteed reward",
    detail: "A large reward or guaranteed return with little explanation can be used to make a risky offer feel irresistible.",
    points: 20,
    pattern: /\b(inheritance|million dollars|lottery|you have won|guaranteed profit|double your money|flip it into|risk[- ]free|selected as the beneficiary)\b/i,
  },
  {
    title: "Secrecy or isolation",
    detail: "Requests to keep the conversation secret can stop you from getting a second opinion from someone you trust.",
    points: 15,
    pattern: /\b(keep (?:this|it) (?:strictly )?confidential|keep (?:this|it) between us|do not tell anyone|don't tell anyone|secret between us)\b/i,
  },
  {
    title: "Unusual payment method",
    detail: "Gift cards, cryptocurrency, wire transfers and person-to-person payment apps can be difficult to reverse.",
    points: 25,
    pattern: /\b(gift card|bitcoin|\bcrypto(?:currency)?\b|cash app|cashapp|zelle|chime|wire transfer|western union|moneygram|friends and family)\b/i,
  },
  {
    title: "Avoiding normal communication",
    detail: "Refusing a call, insisting on a private channel or moving the conversation away from an official platform can make verification harder.",
    points: 15,
    pattern: /\b(whatsapp|telegram|move (?:this|our chat) (?:to|over to)|can't call|cannot call|message me privately)\b/i,
  },
  {
    title: "Bank, government or company impersonation",
    detail: "A message may be pretending to come from a trusted institution to make you obey instructions or reveal information.",
    points: 20,
    pattern: /\\b(bank security team|fraud department|tax authority|government grant|police officer|customs officer|official support team|your account is under investigation)\\b/i,
  },
  {
    title: "Fake delivery or parcel fee",
    detail: "Unexpected delivery messages may use a small fee or address-confirmation link to collect card details or login information.",
    points: 20,
    pattern: /\\b(parcel (?:is )?(?:on hold|held)|delivery (?:failed|attempt)|redelivery fee|customs payment|confirm delivery address|package awaiting payment)\\b/i,
  },
  {
    title: "Remote access or device-control request",
    detail: "A stranger asking you to install remote-access software may be trying to control your device or view sensitive information.",
    points: 30,
    pattern: /\\b(remote access|screen sharing app|install anydesk|install teamviewer|give me access to your device|share your screen so i can help)\\b/i,
  },
  {
    title: "Wallet recovery phrase or private key request",
    detail: "A crypto recovery phrase or private key gives control of a wallet. A legitimate support agent should never ask you to share it.",
    points: 40,
    pattern: /\\b(seed phrase|recovery phrase|private key|wallet phrase|12[- ]word phrase|24[- ]word phrase)\\b/i,
  },
  {
    title: "Emotional emergency or distress",
    detail: "A sudden emergency involving a loved one, travel or medical costs can be used to create pressure before you can verify the story.",
    points: 15,
    pattern: /\b(stranded|hospital|medical emergency|stolen (?:my )?(?:wallet|phone)|accident|emergency money|need help urgently)\b/i,
  },
  {
    title: "Credential or verification-code request",
    detail: "Passwords, one-time passcodes and sign-in codes should never be shared with someone who contacts you.",
    points: 35,
    pattern: /\b(password|one[- ]time (?:password|passcode)|\botp\b|verification code|security code|login code|reset code)\b/i,
  },
  {
    title: "Suspicious link or account action",
    detail: "Unexpected links asking you to sign in, confirm details or unlock an account may be attempts to steal credentials.",
    points: 20,
    pattern: /\b(click (?:this|the) link|verify your account|account (?:will be|has been) (?:suspended|blocked)|confirm your (?:details|identity)|update your payment)\b/i,
  },
];

function assessMessage(message: string): Assessment {
  const findings: Finding[] = rules.flatMap((rule) => {
    const match = message.match(rule.pattern);
    return match
      ? [{ title: rule.title, detail: rule.detail, phrase: match[0], points: rule.points }]
      : [];
  });

  const score = Math.min(100, findings.reduce((sum, item) => sum + item.points, 0));
  const level: Level = score >= 55 ? "High" : score >= 25 ? "Moderate" : "Low";

  let summary = "We found few common warning signs in this message. That does not prove it is safe.";
  if (level === "Moderate") {
    summary = "This message contains warning signs worth checking. Do not act until you have verified the sender independently.";
  }
  if (level === "High") {
    summary = "This message contains several strong scam indicators. Do not send money, share codes or follow its instructions until you have verified the request independently.";
  }
  if (findings.length === 0) {
    summary = "Our checks did not find the patterns covered by this tool. Scams can still look ordinary, so verify unexpected requests through a trusted channel.";
  }

  const actions =
    level === "High"
      ? ["Do not reply, click links or send money.", "Contact the person or organisation through a phone number or website you already trust.", "If you have paid or shared account details, contact your bank or payment provider now."]
      : level === "Moderate"
        ? ["Pause before responding or making a payment.", "Verify the sender using contact details you find independently.", "Ask someone you trust to review the request with you."]
        : ["Stay alert if the sender asks for money, codes or personal information.", "Check links and sender details independently.", "If anything feels unusual, run the check again or ask someone you trust."];
  return { score, level, summary, findings, actions };
}

function scoreLabel(score: number) {
  if (score >= 55) return "High risk";
  if (score >= 25) return "Moderate risk";
  return "Low risk";
}

export default function Home() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Assessment | null>(null);
  const [activeSample, setActiveSample] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lookup, setLookup] = useState("");
  const [lookupResult, setLookupResult] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState(false);
  const [openGuide, setOpenGuide] = useState<number | null>(0);
  const [scenarioAnswer, setScenarioAnswer] = useState<string | null>(null);

  const quizQuestions = [
    "Are you being asked to pay money before receiving a prize, job, loan or other promised benefit?",
    "Is the person pressuring you to act quickly or keep the request secret?",
    "Are they asking you to pay using crypto, gift cards, wire transfer or a payment app?",
    "Have they refused to let you verify their identity through an official or trusted channel?",
    "Are they asking for your password, one-time code or banking details?",
  ];
  const answeredCount = Object.keys(quizAnswers).length;
  const quizScore = useMemo(
    () => Object.values(quizAnswers).filter((answer) => answer === "yes").length,
    [quizAnswers],
  );

  function analyze() {
    if (!message.trim()) return;
    setResult(assessMessage(message.trim()));
    setTimeout(() => document.getElementById("case-file")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  }

  function useSample(index: number) {
    setMessage(samples[index].text);
    setActiveSample(index);
    setResult(null);
    document.getElementById("message-checker")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function copySummary() {
    if (!result) return;
    const summary = `CySafe message assessment\nRisk: ${result.level} (${result.score}/100)\n\n${result.summary}\n\nWarning signs:\n${result.findings.map((item) => `- ${item.title}: ${item.detail}`).join("\n")}\n\nThis is an automated risk assessment, not proof of fraud.`;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function runLookup() {
    if (lookup.trim()) setLookupResult(true);
  }

  const levelClass = result?.level.toLowerCase() ?? "low";
  const guides = [
    { title: "Advance-fee fraud", tag: "419 • Fake prizes • Inheritances", intro: "You are promised money, a contract, a prize or an inheritance — but must pay first.", signs: ["A fee is required before funds or a prize can be released.", "The sender claims you were selected unexpectedly.", "They ask you to keep the arrangement secret.", "The payment must happen through an unusual or hard-to-reverse method."], response: "Do not pay to unlock money you have not independently verified. Check the organisation through an official website or phone number you find yourself." },
    { title: "Romance and catfishing", tag: "Dating • Emotional pressure", intro: "Someone builds trust online and later invents an emergency that requires money.", signs: ["They avoid meeting or live verification repeatedly.", "A sudden travel, medical, customs or family emergency appears.", "They ask for money, gift cards or crypto.", "They pressure you not to discuss the relationship with others."], response: "Do not send money or identity documents. Talk to someone you trust and verify claims independently. Reverse-search profile photos where appropriate." },
    { title: "Fake jobs and money mules", tag: "Recruitment • Payments • Remote work", intro: "A supposed employer asks you to receive, move or return money as part of a job.", signs: ["You must use your personal bank account to process company funds.", "You are asked to pay for equipment or training before a verified offer.", "They send money and ask you to forward part of it elsewhere.", "The role has unusually high pay for vague duties."], response: "Never move money for an unknown employer. Contact your bank if funds have already entered your account and do not spend or forward them." },
    { title: "Phishing and OTP theft", tag: "Fake alerts • Login pages • Codes", intro: "A message imitates a bank, delivery company or service to steal account access.", signs: ["An unexpected message says your account will be blocked.", "A link asks you to sign in or confirm payment details.", "Someone asks you to read out a one-time passcode.", "The sender address or web domain is subtly misspelled."], response: "Do not open the message link. Visit the service using its official app or a saved website address. Never share a one-time code with anyone." },
    { title: "AI impersonation and deepfakes", tag: "Voice cloning • Fake video • Synthetic text", intro: "Scammers can imitate a familiar voice, create convincing images or write polished messages with AI.", signs: ["A familiar voice makes an unusual urgent money request.", "They insist you cannot verify through another channel.", "A video or voice note is treated as the only proof of identity.", "The request involves secrecy, urgency or an unfamiliar payment method."], response: "Call the person back using a number you already have. Agree on a family verification phrase and confirm unusual requests with another trusted person." },
    { title: "Investment and crypto fraud", tag: "Trading • Guaranteed returns • Wallets", intro: "A scheme promises unusually high or guaranteed returns and may show fabricated account balances.", signs: ["Returns are described as guaranteed or risk-free.", "You must pay more to withdraw your own balance.", "A stranger or group pressures you to invest quickly.", "They ask for your wallet recovery phrase or private key."], response: "Do not pay withdrawal or tax fees demanded by an unknown platform. Never share a seed phrase or private key. Verify financial firms with the relevant regulator." },
  ];
  const scenario = { prompt: "A recruiter offers remote work with excellent pay. They say they will send money to your bank account and ask you to transfer part of it to a supplier. What should you do?", choices: ["Accept — it is part of the job", "Pause and verify; do not move money for them", "Send a small test transfer first"], correct: "Pause and verify; do not move money for them", explanation: "Receiving and forwarding money for an unknown employer can make you a money mule, even if the job looks legitimate. Contact your bank if funds have already arrived." };

  return (
    <main>
      <div className="free-strip">
        <ShieldCheck size={14} strokeWidth={2.2} />
        <span><strong>CySafe is 100% free.</strong> We will never ask for money, passwords, or bank details to “recover” funds.</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#" aria-label="CySafe home">
          <span className="brand-mark"><Shield size={20} strokeWidth={2.3} /></span>
          <span>CySafe</span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#message-checker" onClick={() => setMenuOpen(false)}>Check</a>
          <a href="#report" onClick={() => setMenuOpen(false)}>Report</a>
          <a href="#scam-library" onClick={() => setMenuOpen(false)}>Learn</a>
          <a href="#emergency" onClick={() => setMenuOpen(false)}>Emergency</a>
          <a className="nav-help" href="#emergency" onClick={() => setMenuOpen(false)}>Get help <ArrowUpRightIcon /></a>
        </nav>
      </header>

      <section className="hero-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> EDITORIAL DETECTIVE <span className="eyebrow-divider">/</span> ANTI-SCAM TRIAGE</div>
          <h1>Before you send<br className="desktop-break" /> a dime, <span>check it here.</span></h1>
          <p className="hero-description">Paste a suspicious message, check an account, or take our quick pitch check. Get a clear explanation of the warning signs — without sharing your private message.</p>
          <div className="hero-proof">
            <span><LockKeyhole size={15} /> Private by default</span>
            <span><Fingerprint size={15} /> No account needed</span>
            <span><ShieldCheck size={15} /> Always free</span>
          </div>
        </div>

        <section className="checker-card" id="message-checker">
          <div className="checker-heading">
            <div>
              <div className="section-kicker">MESSAGE CHECKER</div>
              <h2>Does this message feel off?</h2>
              <p>Paste the email, text or DM below. We’ll check it for common scam tactics.</p>
            </div>
            <span className="private-stamp"><LockKeyhole size={13} /> PRIVATE</span>
          </div>

          <label className="sr-only" htmlFor="suspicious-message">Paste a suspicious message</label>
          <textarea
            id="suspicious-message"
            value={message}
            onChange={(event) => { setMessage(event.target.value); setResult(null); setActiveSample(null); }}
            placeholder="Paste the suspicious message here…"
            maxLength={10000}
          />
          <div className="input-meta">
            <span><LockKeyhole size={13} /> Analyzed privately in your browser</span>
            <span>{message.length.toLocaleString()} / 10,000</span>
          </div>

          <div className="sample-row">
            <span className="sample-label">TRY A SAMPLE</span>
            {samples.map((sample, index) => (
              <button key={sample.label} className={activeSample === index ? "sample-chip active" : "sample-chip"} onClick={() => useSample(index)}>
                {sample.label}
              </button>
            ))}
          </div>

          <div className="checker-actions">
            <button className="clear-button" onClick={() => { setMessage(""); setResult(null); setActiveSample(null); }}>Clear</button>
            <button className="analyze-button" onClick={analyze} disabled={!message.trim()}>
              Analyze message <ArrowRight size={17} />
            </button>
          </div>
          <p className="privacy-footnote"><ShieldCheck size={14} /> Your message stays on this device. It is not uploaded or stored by CySafe.</p>
        </section>
      </section>

      {result && (
        <section className="result-section" id="case-file" aria-live="polite">
          <div className="result-topline">
            <div className="section-kicker">YOUR CHECK RESULTS</div>
            <button className="text-button" onClick={() => setResult(null)}><X size={15} /> Close results</button>
          </div>
          <div className={`result-card ${levelClass}`}>
            <div className="result-main">
              <div className="result-status">
                <span className={`risk-icon ${levelClass}`}>{result.level === "High" ? <ShieldAlert size={23} /> : result.level === "Moderate" ? <Eye size={23} /> : <ShieldCheck size={23} />}</span>
                <div><span className="result-label">ASSESSMENT</span><h2>{result.level} risk</h2></div>
              </div>
              <p className="result-summary">{result.summary}</p>
              <div className="result-meter">
                <div className="meter-track"><span style={{ width: `${result.score}%` }} /></div>
                <div className="meter-labels"><span>{scoreLabel(result.score)}</span><strong>{result.score}<small> / 100</small></strong></div>
              </div>
            </div>
            <div className="result-detail">
              <div className="result-detail-heading"><FileSearch size={17} /><h3>What we noticed</h3></div>
              {result.findings.length ? (
                <div className="finding-list">
                  {result.findings.map((finding) => (
                    <article className="finding" key={finding.title}>
                      <span className="finding-check"><Check size={14} /></span>
                      <div><strong>{finding.title}</strong><p>{finding.detail}</p>{finding.phrase && <span className="matched-phrase">Matched phrase: “{finding.phrase}”</span>}</div>
                    </article>
                  ))}
                </div>
              ) : <p className="no-findings">No common warning patterns were detected. That does not guarantee the message is safe.</p>}
              <div className="next-steps">
                <h3>What to do next</h3>
                {result.actions.map((action, index) => <p key={action}><span>{index + 1}</span>{action}</p>)}
              </div>
              <button className="copy-button" onClick={copySummary}><Clipboard size={15} /> {copied ? "Copied" : "Copy assessment"}</button>
            </div>
          </div>
          <p className="assessment-note">CySafe highlights patterns associated with scams. This is an educational risk assessment, not a guarantee or a determination that a person is committing fraud.</p>
        </section>
      )}

      <section className="quiet-steps">
        <div className="quiet-step"><span>01</span><div><strong>Pause</strong><p>Do not reply, argue or click links. Give yourself time to think.</p></div></div>
        <div className="quiet-step"><span>02</span><div><strong>Verify</strong><p>Contact the person or organisation through a channel you already trust.</p></div></div>
        <div className="quiet-step"><span>03</span><div><strong>Protect</strong><p>If money or account details are involved, contact your bank or provider quickly.</p></div></div>
      </section>

      <section className="secondary-section" id="account-check">
        <div className="secondary-copy">
          <div className="section-kicker">COMMUNITY LOOKUP</div>
          <h2>Check before you trust an account.</h2>
          <p>Search a phone number, email or payment handle for community reports. A report is a warning to investigate — not proof of wrongdoing.</p>
        </div>
        <div className="lookup-card">
          <label htmlFor="lookup-input">Phone, email, username or payment tag</label>
          <div className="lookup-field"><Search size={18} /><input id="lookup-input" value={lookup} onChange={(event) => { setLookup(event.target.value); setLookupResult(false); }} placeholder="e.g. name@example.com" /><button onClick={runLookup} disabled={!lookup.trim()}>Search</button></div>
          {lookupResult && <div className="lookup-empty"><CircleHelp size={18} /><div><strong>No live community database connected yet</strong><p>This first release only includes the private message checker. Community lookup will be enabled after the secure reporting database is configured.</p></div></div>}
          <p className="lookup-note"><LockKeyhole size={13} /> Phone numbers and email sender details can be spoofed or reassigned.</p>
        </div>
      </section>

      <section className="quiz-section" id="learn">
        <div className="quiz-intro">
          <div className="section-kicker">NOT A TEXT MESSAGE?</div>
          <h2>Trust your instincts.<br /><span>Then check the facts.</span></h2>
          <p>For phone calls, voice notes or face-to-face pitches, answer five quick questions to spot common pressure tactics.</p>
          <button className="outline-button" onClick={() => setQuizOpen(!quizOpen)}>{quizOpen ? "Close the check" : "Start the 5-question check"} <ArrowRight size={16} /></button>
        </div>
        <div className="quiz-preview">
          <div className="quiz-preview-top"><span><MessageSquareText size={17} /> QUICK PITCH CHECK</span><span>5 QUESTIONS</span></div>
          <div className="quiz-question-preview"><span>01 / 05</span><h3>Are they asking you to pay before you receive something?</h3><p>Upfront fees are a common warning sign in fake prizes, jobs and investment offers.</p></div>
          <div className="quiz-progress"><span /></div>
          <div className="quiz-preview-foot"><span>About 1 minute</span><span>No personal details needed</span></div>
        </div>
      </section>

      {quizOpen && (
        <section className="quiz-panel" aria-live="polite">
          <div className="quiz-panel-head"><div><div className="section-kicker">5-QUESTION PITCH CHECK</div><h2>What is the person asking you to do?</h2></div><button className="icon-button" onClick={() => setQuizOpen(false)} aria-label="Close quiz"><X size={18} /></button></div>
          <div className="quiz-progress-label"><span>{answeredCount} of 5 answered</span><span>{Math.round((answeredCount / 5) * 100)}%</span></div>
          <div className="quiz-progress full"><span style={{ width: `${(answeredCount / 5) * 100}%` }} /></div>
          {quizQuestions.map((question, index) => (
            <div className="quiz-question" key={question}>
              <strong><span>{String(index + 1).padStart(2, "0")}</span>{question}</strong>
              <div className="answer-buttons">
                {["yes", "no", "not sure"].map((answer) => <button key={answer} className={quizAnswers[index] === answer ? "answer-choice selected" : "answer-choice"} onClick={() => setQuizAnswers((current) => ({ ...current, [index]: answer }))}>{answer === "yes" ? "Yes" : answer === "no" ? "No" : "Not sure"}</button>)}
              </div>
            </div>
          ))}
          {answeredCount === 5 && <div className={`quiz-result ${quizScore >= 3 ? "high" : quizScore >= 1 ? "moderate" : "low"}`}><strong>{quizScore >= 3 ? "Several warning signs" : quizScore >= 1 ? "Some things need checking" : "Few warning signs selected"}</strong><p>{quizScore >= 3 ? "Pause and do not send money or personal information. Verify the person or offer independently." : "This does not prove the pitch is safe. Verify unexpected requests using contact details you find independently."}</p></div>}
          <button className="reset-quiz" onClick={() => setQuizAnswers({})}><RotateCcw size={14} /> Reset answers</button>
        </section>
      )}


      <section className="learning-library" id="scam-library">
        <div className="library-heading">
          <div>
            <div className="section-kicker">THE LEARNING CENTRE</div>
            <h2>Know the playbook.<br /><span>Recognise the pressure.</span></h2>
            <p>Scams change their story. The tactics behind them are often familiar. Open a guide to understand what to look for and how to respond.</p>
          </div>
          <div className="library-note"><ShieldCheck size={19} /><span>Learn the behaviour, not the stereotype.</span></div>
        </div>
        <div className="guide-list">
          {guides.map((guide, index) => (
            <article className={openGuide === index ? "guide-item expanded" : "guide-item"} key={guide.title}>
              <button className="guide-toggle" onClick={() => setOpenGuide(openGuide === index ? null : index)} aria-expanded={openGuide === index}>
                <span className="guide-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="guide-title-wrap"><strong>{guide.title}</strong><small>{guide.tag}</small></span>
                <span className="guide-chevron">{openGuide === index ? "−" : "+"}</span>
              </button>
              {openGuide === index && <div className="guide-content">
                <p>{guide.intro}</p>
                <div className="guide-columns"><div><strong>Warning signs</strong>{guide.signs.map((sign) => <p className="guide-sign" key={sign}><Check size={14} />{sign}</p>)}</div><div className="guide-response"><strong>How to protect yourself</strong><p>{guide.response}</p></div></div>
              </div>}
            </article>
          ))}
        </div>
      </section>

      <section className="spot-scam-section">
        <div className="spot-scam-copy">
          <div className="section-kicker">SPOT THE SCAM</div>
          <h2>One situation.<br /><span>One safer decision.</span></h2>
          <p>Test your instincts with a short real-world scenario. There is no score to lose — just a useful lesson.</p>
        </div>
        <div className="scenario-card">
          <span className="scenario-label">SCENARIO 01 / 01</span>
          <h3>{scenario.prompt}</h3>
          <div className="scenario-choices">
            {scenario.choices.map((choice) => <button key={choice} className={scenarioAnswer === choice ? "scenario-choice chosen" : "scenario-choice"} onClick={() => setScenarioAnswer(choice)}>{choice}<ArrowRight size={15} /></button>)}
          </div>
          {scenarioAnswer && <div className={scenarioAnswer === scenario.correct ? "scenario-feedback correct" : "scenario-feedback"}>
            <strong>{scenarioAnswer === scenario.correct ? "That is the safer choice." : "Not the safest option."}</strong>
            <p>{scenario.explanation}</p>
          </div>}
          <button className="scenario-reset" onClick={() => setScenarioAnswer(null)}><RotateCcw size={13} /> Try again</button>
        </div>
      </section>

      <section className="report-foundation" id="report">
        <div className="report-icon"><Fingerprint size={22} /></div>
        <div className="report-foundation-copy"><div className="section-kicker">COMMUNITY PROTECTION</div><h2>Help warn the next person.</h2><p>CySafe is preparing a moderated community reporting database. Reports will be reviewed before publication, and reporter identities will never appear in public search results.</p></div>
        <div className="report-status"><span className="status-dot" /> Secure reporting is being prepared</div>
      </section>

      <section className="emergency-section" id="emergency">
        <div className="emergency-icon"><ShieldAlert size={22} /></div>
        <div className="emergency-copy"><div className="section-kicker">IF YOU HAVE ALREADY PAID</div><h2>Act quickly. You still have steps you can take.</h2><p>Contact your bank or payment provider immediately, ask whether the transaction can be stopped, secure affected accounts and keep your evidence.</p></div>
        <a href="https://www.consumerfinance.gov/consumer-tools/fraud/" target="_blank" rel="noreferrer" className="emergency-link">Read the safety steps <ExternalLink size={15} /></a>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <a className="brand footer-brand" href="#"><span className="brand-mark"><Shield size={19} /></span><span>CySafe</span></a>
          <p>Clear information for safer decisions online.</p>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} CySafe. Free for everyone.</span><span>Private by default. Built around behaviour, not nationality.</span></div>
        <p className="footer-disclaimer">CySafe is an educational tool. It cannot guarantee that a message, account or transaction is safe or fraudulent.</p>
      </footer>
    </main>
  );
}

function ArrowUpRightIcon() {
  return <ArrowUpRight size={14} />;
}
