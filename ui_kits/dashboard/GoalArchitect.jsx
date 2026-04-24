// GoalArchitect.jsx — Goal input + roadmap generator
const GoalArchitect = ({ onGoalSubmit }) => {
  const [value, setValue] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = () => {
    if (!value.trim()) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onGoalSubmit(value.trim()); }, 1800);
  };

  const examples = [
    'Become a Blockchain Security Researcher',
    'Land a Machine Learning Engineer role at FAANG',
    'Build and launch a SaaS product as a solo founder',
    'Transition from frontend to full-stack engineering',
  ];

  return (
    <div style={gaStyles.wrap}>
      <div style={gaStyles.inner}>
        {/* Hero */}
        <div style={gaStyles.hero}>
          <div style={gaStyles.iconWrap}>
            <i data-lucide="target" style={{width:28,height:28,color:'#00C2FF'}}></i>
          </div>
          <h1 style={gaStyles.h1}>Architect Your Career Goal</h1>
          <p style={gaStyles.sub}>Describe your long-term career aspiration. Our AI will generate a personalized, verifiable roadmap of short-term tasks.</p>
        </div>

        {/* Input */}
        <div style={gaStyles.inputWrap}>
          <textarea
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="e.g. Become a Blockchain Security Researcher"
            rows={3}
            style={gaStyles.textarea}
          />
          <button
            onClick={handleSubmit}
            disabled={!value.trim() || loading}
            style={{...gaStyles.btn, opacity: (!value.trim() || loading) ? 0.45 : 1}}
          >
            {loading ? (
              <span style={{display:'flex',alignItems:'center',gap:8}}>
                <span style={gaStyles.spinner}></span>Generating Roadmap…
              </span>
            ) : (
              <span style={{display:'flex',alignItems:'center',gap:8}}>
                <i data-lucide="cpu" style={{width:16,height:16}}></i>Generate Roadmap
              </span>
            )}
          </button>
        </div>

        {/* Examples */}
        <div style={gaStyles.examplesWrap}>
          <div style={gaStyles.exLabel}>Try an example:</div>
          <div style={gaStyles.chips}>
            {examples.map(e => (
              <button key={e} onClick={() => setValue(e)} style={gaStyles.chip}>{e}</button>
            ))}
          </div>
        </div>

        {/* Features */}
        <div style={gaStyles.features}>
          {[
            {icon:'cpu', text:'LLM-generated task breakdown'},
            {icon:'shield-check', text:'NLP-verified proof of completion'},
            {icon:'lock', text:'SHA-256 tamper-evident hashing'},
          ].map(f => (
            <div key={f.text} style={gaStyles.feature}>
              <i data-lucide={f.icon} style={{width:14,height:14,color:'#00C2FF',flexShrink:0}}></i>
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const gaStyles = {
  wrap: { display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100%', padding:'48px 24px' },
  inner: { maxWidth:620, width:'100%' },
  hero: { textAlign:'center', marginBottom:32 },
  iconWrap: {
    width:60, height:60, borderRadius:14, background:'rgba(0,194,255,0.1)',
    border:'1px solid rgba(0,194,255,0.2)', display:'flex', alignItems:'center',
    justifyContent:'center', margin:'0 auto 20px',
  },
  h1: {
    fontFamily:"'Space Grotesk',sans-serif", fontSize:32, fontWeight:700,
    color:'#F1F5F9', letterSpacing:'-0.02em', marginBottom:12,
  },
  sub: { fontFamily:"'DM Sans',sans-serif", fontSize:15, color:'#94A3B8', lineHeight:1.6 },
  inputWrap: { display:'flex', flexDirection:'column', gap:10, marginBottom:20 },
  textarea: {
    width:'100%', background:'#111827', border:'1px solid #2A3347', borderRadius:8,
    color:'#F1F5F9', fontFamily:"'DM Sans',sans-serif", fontSize:15, padding:'14px 16px',
    resize:'none', outline:'none', lineHeight:1.5, transition:'border-color 150ms ease, box-shadow 150ms ease',
    boxSizing:'border-box',
  },
  btn: {
    background:'#00C2FF', color:'#0B0F1A', border:'none', borderRadius:7,
    fontFamily:"'DM Sans',sans-serif", fontSize:14, fontWeight:700, padding:'13px 24px',
    cursor:'pointer', transition:'all 150ms ease',
  },
  spinner: {
    width:14, height:14, border:'2px solid rgba(0,0,0,0.2)', borderTopColor:'#0B0F1A',
    borderRadius:'50%', display:'inline-block', animation:'spin 0.7s linear infinite',
  },
  examplesWrap: { marginBottom:28 },
  exLabel: { fontFamily:"'DM Sans',sans-serif", fontSize:11, color:'#4B5C70', marginBottom:8, fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase' },
  chips: { display:'flex', flexWrap:'wrap', gap:6 },
  chip: {
    background:'#1A2236', border:'1px solid #2A3347', borderRadius:9999,
    fontFamily:"'DM Sans',sans-serif", fontSize:12, color:'#94A3B8', padding:'5px 12px',
    cursor:'pointer', transition:'all 150ms ease',
  },
  features: { display:'flex', gap:20, justifyContent:'center', flexWrap:'wrap' },
  feature: {
    display:'flex', alignItems:'center', gap:6, fontSize:12, color:'#64748B',
    fontFamily:"'DM Sans',sans-serif",
  },
};

Object.assign(window, { GoalArchitect });
