// VerificationPortal.jsx — Submit proof URL + auditing + result states
const VerificationPortal = ({ tasks, onVerified }) => {
  const [selectedTask, setSelectedTask] = React.useState(null);
  const [url, setUrl] = React.useState('');
  const [phase, setPhase] = React.useState('idle'); // idle | auditing | verified | error
  const [progress, setProgress] = React.useState(0);

  const eligible = tasks.filter(t => t.status === 'In Progress');

  const handleSubmit = () => {
    if (!selectedTask || !url.trim()) return;
    setPhase('auditing');
    setProgress(0);
    const steps = [15, 35, 55, 72, 88, 100];
    steps.forEach((p, i) => setTimeout(() => {
      setProgress(p);
      if (p === 100) setTimeout(() => {
        setPhase(Math.random() > 0.15 ? 'verified' : 'error');
      }, 400);
    }, i * 500));
  };

  const handleReset = () => { setPhase('idle'); setUrl(''); setSelectedTask(null); setProgress(0); };

  const auditSteps = [
    { label: 'Scraping URL content (BeautifulSoup4)', pct: 20 },
    { label: 'Parsing document structure', pct: 38 },
    { label: 'SpaCy NER — extracting entities', pct: 58 },
    { label: 'Comparing against task requirements', pct: 78 },
    { label: 'Generating SHA-256 integrity hash', pct: 100 },
  ];

  // Simulated NLP extraction results shown mid-audit
  const extractedEntities = {
    studentName: 'Student',
    taskTitle: selectedTask?.title || '—',
    completionDate: 'Apr 18, 2026',
  };

  return (
    <div style={{padding:'32px 40px', maxWidth:680, margin:'0 auto'}}>
      <div style={{marginBottom:28}}>
        <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:600, color:'#F1F5F9', marginBottom:6}}>Verification Portal</div>
        <div style={{fontSize:14, color:'#64748B', fontFamily:"'DM Sans',sans-serif"}}>Submit external proof for NLP-powered audit and tamper-evident verification.</div>
      </div>

      {phase === 'idle' && (
        <div style={{display:'flex', flexDirection:'column', gap:18}}>
          {/* Task selector */}
          <div>
            <label style={vpLabel}>Select Task to Verify</label>
            <div style={{display:'flex', flexDirection:'column', gap:8, marginTop:6}}>
              {eligible.length === 0 ? (
                <div style={{padding:'16px', background:'#1A2236', border:'1px solid #2A3347', borderRadius:8, fontSize:13, color:'#4B5C70', fontFamily:"'DM Sans',sans-serif"}}>
                  No in-progress tasks. Start a task from the Roadmap first.
                </div>
              ) : eligible.map(t => (
                <div key={t.id} onClick={() => setSelectedTask(t)} style={{
                  padding:'12px 16px', background: selectedTask?.id===t.id ? 'rgba(99,102,241,0.1)' : '#1A2236',
                  border:`1px solid ${selectedTask?.id===t.id ? 'rgba(99,102,241,0.4)' : '#2A3347'}`,
                  borderRadius:8, cursor:'pointer', transition:'all 150ms ease',
                  display:'flex', justifyContent:'space-between', alignItems:'center',
                }}>
                  <div>
                    <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:13, fontWeight:600, color:'#F1F5F9'}}>{t.title}</div>
                    <div style={{fontSize:12, color:'#64748B', fontFamily:"'DM Sans',sans-serif", marginTop:2}}>{t.description}</div>
                  </div>
                  {selectedTask?.id===t.id && <i data-lucide="check-circle" style={{width:16,height:16,color:'#6366F1',flexShrink:0}}></i>}
                </div>
              ))}
            </div>
          </div>

          {/* URL input */}
          <div>
            <label style={vpLabel}>Proof URL</label>
            <div style={{position:'relative', marginTop:6}}>
              <input
                type="url"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://github.com/your-repo or https://coursera.org/certificate/..."
                style={{
                  width:'100%', background:'#0B0F1A', border:'1px solid #2A3347',
                  borderRadius:7, color:'#F1F5F9', fontFamily:"'DM Sans',sans-serif", fontSize:14,
                  padding:'11px 14px 11px 40px', outline:'none', boxSizing:'border-box',
                  transition:'border-color 150ms ease, box-shadow 150ms ease',
                }}
                onFocus={e=>{e.target.style.borderColor='#00C2FF';e.target.style.boxShadow='0 0 0 2px rgba(0,194,255,0.15)'}}
                onBlur={e=>{e.target.style.borderColor='#2A3347';e.target.style.boxShadow='none'}}
              />
              <i data-lucide="external-link" style={{position:'absolute',left:13,top:'50%',transform:'translateY(-50%)',width:15,height:15,color:'#4B5C70',pointerEvents:'none'}}></i>
            </div>
            <div style={{fontSize:11, color:'#4B5C70', marginTop:5, fontFamily:"'DM Sans',sans-serif"}}>
              Accepted: GitHub, Coursera, LinkedIn, YouTube, personal blogs, academic papers
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!selectedTask || !url.trim()}
            style={{
              background:'#00C2FF', color:'#0B0F1A', border:'none', borderRadius:7,
              fontFamily:"'DM Sans',sans-serif", fontSize:14, fontWeight:700, padding:'13px 24px',
              cursor: !selectedTask||!url.trim() ? 'not-allowed' : 'pointer',
              opacity: !selectedTask||!url.trim() ? 0.4 : 1,
              display:'flex', alignItems:'center', gap:8, width:'fit-content',
              transition:'all 150ms ease',
            }}
          >
            <i data-lucide="upload" style={{width:16,height:16}}></i>
            Submit for Audit
          </button>
        </div>
      )}

      {phase === 'auditing' && (
        <div style={{background:'#1A2236', border:'1px solid rgba(0,194,255,0.25)', borderRadius:10, padding:24}}>
          <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:20}}>
            <div style={{width:36,height:36,borderRadius:'50%',background:'rgba(0,194,255,0.1)',border:'2px solid rgba(0,194,255,0.3)',display:'flex',alignItems:'center',justifyContent:'center',animation:'spin 1s linear infinite'}}>
              <i data-lucide="cpu" style={{width:16,height:16,color:'#00C2FF'}}></i>
            </div>
            <div>
              <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:15, fontWeight:600, color:'#00C2FF'}}>NLP Engine Auditing</div>
              <div style={{fontSize:12, color:'#64748B', fontFamily:"'DM Sans',sans-serif"}}>Analyzing your submission for relevance and authenticity…</div>
            </div>
          </div>
          {/* Progress bar */}
          <div style={{background:'#0B0F1A', borderRadius:99, height:6, marginBottom:16, overflow:'hidden'}}>
            <div style={{height:'100%', background:'#00C2FF', borderRadius:99, width:`${progress}%`, transition:'width 400ms ease'}}></div>
          </div>
          {/* Steps */}
          <div style={{display:'flex', flexDirection:'column', gap:8}}>
            {auditSteps.map((step) => {
              const done = progress >= step.pct;
              const active = progress < step.pct && progress >= (step.pct - 25);
              return (
                <div key={step.label} style={{display:'flex', alignItems:'center', gap:10, fontSize:12, fontFamily:"'DM Sans',sans-serif"}}>
                  <div style={{width:16,height:16,borderRadius:'50%',border:`1px solid ${done?'#10B981':active?'#00C2FF':'#2A3347'}`,background:done?'rgba(16,185,129,0.15)':active?'rgba(0,194,255,0.1)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                    {done && <i data-lucide="check" style={{width:9,height:9,color:'#10B981'}}></i>}
                  </div>
                  <span style={{color: done?'#94A3B8':active?'#F1F5F9':'#4B5C70'}}>{step.label}</span>
                </div>
              );
            })}
          </div>

          {/* NLP extraction results — shown once SpaCy step passes */}
          {progress >= 58 && (
            <div style={{marginTop:16, padding:'12px 14px', background:'rgba(99,102,241,0.07)', border:'1px solid rgba(99,102,241,0.2)', borderRadius:8}}>
              <div style={{fontSize:9,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',color:'#6366F1',fontFamily:"'DM Sans',sans-serif",marginBottom:10}}>
                SpaCy NER — Extracted Entities
              </div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10}}>
                {[
                  {label:'Student Name', value: extractedEntities.studentName},
                  {label:'Task / Course Title', value: extractedEntities.taskTitle},
                  {label:'Completion Date', value: extractedEntities.completionDate},
                ].map(e => (
                  <div key={e.label} style={{background:'#111827', border:'1px solid #1E2A3A', borderRadius:6, padding:'8px 10px'}}>
                    <div style={{fontSize:9,fontWeight:700,letterSpacing:'0.08em',textTransform:'uppercase',color:'#4B5C70',fontFamily:"'DM Sans',sans-serif",marginBottom:3}}>{e.label}</div>
                    <div style={{fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:'#F1F5F9'}}>{e.value}</div>
                  </div>
                ))}
              </div>
              {progress >= 78 && (
                <div style={{marginTop:10, display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#10B981', fontFamily:"'DM Sans',sans-serif"}}>
                  <i data-lucide="check-circle" style={{width:12,height:12}}></i>
                  Entities match task requirements — audit passed
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {phase === 'verified' && selectedTask && (
        <div style={{background:'rgba(16,185,129,0.06)', border:'1px solid rgba(16,185,129,0.25)', borderRadius:10, padding:24}}>
          <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:16}}>
            <i data-lucide="shield-check" style={{width:24,height:24,color:'#10B981'}}></i>
            <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:17, fontWeight:600, color:'#10B981'}}>Achievement Verified</div>
          </div>
          <div style={{fontSize:14, color:'#94A3B8', fontFamily:"'DM Sans',sans-serif", marginBottom:16}}>
            <strong style={{color:'#F1F5F9'}}>{selectedTask.title}</strong> has been verified. Your proof was audited and confirmed relevant.
          </div>
          {/* Hash */}
          <div style={{background:'rgba(0,194,255,0.06)',border:'1px solid rgba(0,194,255,0.15)',borderRadius:7,padding:'10px 14px',marginBottom:16}}>
            <div style={{fontSize:9,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',color:'#4B5C70',marginBottom:5,fontFamily:"'DM Sans',sans-serif"}}>SHA-256 Integrity Hash</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:'#22D3EE',wordBreak:'break-all',lineHeight:1.6}}>
              sha256:{Array.from({length:64},()=>'0123456789abcdef'[Math.floor(Math.random()*16)]).join('')}
            </div>
          </div>
          <button onClick={()=>{onVerified(selectedTask.id);handleReset();}} style={{background:'#10B981',color:'#022C22',border:'none',borderRadius:7,fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:700,padding:'10px 20px',cursor:'pointer'}}>
            Return to Roadmap
          </button>
        </div>
      )}

      {phase === 'error' && (
        <div style={{background:'rgba(244,63,94,0.06)', border:'1px solid rgba(244,63,94,0.25)', borderRadius:10, padding:24}}>
          <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:12}}>
            <i data-lucide="alert-triangle" style={{width:22,height:22,color:'#F43F5E'}}></i>
            <div style={{fontFamily:"'Space Grotesk',sans-serif", fontSize:16, fontWeight:600, color:'#F43F5E'}}>Audit Failed</div>
          </div>
          <div style={{fontSize:13, color:'#94A3B8', fontFamily:"'DM Sans',sans-serif", marginBottom:16}}>
            The NLP engine could not verify relevance between your submission and the task requirements. Please submit a more specific proof URL.
          </div>
          <button onClick={handleReset} style={{background:'transparent',color:'#F43F5E',border:'1px solid rgba(244,63,94,0.4)',borderRadius:7,fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,padding:'9px 18px',cursor:'pointer'}}>
            Try Again
          </button>
        </div>
      )}
    </div>
  );
};

const vpLabel = { fontFamily:"'DM Sans',sans-serif", fontSize:12, fontWeight:600, color:'#94A3B8', letterSpacing:'0.04em' };

Object.assign(window, { VerificationPortal });
