// IntegrityBadge.jsx — Badge modal overlay for verified tasks

// VerifyIntegrityButton — demos the /verify-integrity endpoint
const VerifyIntegrityButton = ({ task }) => {
  const [state, setState] = React.useState('idle');
  const handleVerify = () => { setState('checking'); setTimeout(() => setState('valid'), 1600); };
  return (
    <div style={{marginBottom:12}}>
      {state === 'idle' && (
        <button onClick={handleVerify} style={{width:'100%',background:'transparent',border:'1px solid rgba(0,194,255,0.3)',color:'#00C2FF',borderRadius:7,fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:600,padding:'9px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:7}}>
          <i data-lucide="refresh-cw" style={{width:13,height:13}}></i>Verify Integrity (recalculate hash)
        </button>
      )}
      {state === 'checking' && (
        <div style={{padding:'9px',textAlign:'center',fontSize:12,color:'#00C2FF',fontFamily:"'DM Sans',sans-serif",display:'flex',alignItems:'center',justifyContent:'center',gap:7,border:'1px solid rgba(0,194,255,0.2)',borderRadius:7}}>
          <span style={{width:12,height:12,border:'2px solid rgba(0,194,255,0.2)',borderTopColor:'#00C2FF',borderRadius:'50%',display:'inline-block',animation:'spin 0.7s linear infinite'}}></span>
          POST /verify-integrity — recalculating…
        </div>
      )}
      {state === 'valid' && (
        <div style={{padding:'9px',fontSize:12,color:'#10B981',fontFamily:"'DM Sans',sans-serif",background:'rgba(16,185,129,0.07)',border:'1px solid rgba(16,185,129,0.2)',borderRadius:7,display:'flex',alignItems:'center',gap:7}}>
          <i data-lucide="shield-check" style={{width:13,height:13}}></i>Hash matches — database record is untampered
        </div>
      )}
    </div>
  );
};

const IntegrityBadge = ({ task, onClose }) => {
  if (!task) return null;
  return (
    <div style={{position:'fixed',inset:0,background:'rgba(11,15,26,0.85)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100,backdropFilter:'blur(8px)'}} onClick={onClose}>
      <div style={{background:'#1A2236',border:'1px solid rgba(16,185,129,0.3)',borderRadius:14,padding:28,maxWidth:440,width:'90%',boxShadow:'0 8px 32px rgba(0,0,0,0.6)'}} onClick={e=>e.stopPropagation()}>
        {/* Header */}
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:20}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:44,height:44,borderRadius:10,background:'rgba(16,185,129,0.12)',border:'1px solid rgba(16,185,129,0.3)',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <i data-lucide="shield-check" style={{width:22,height:22,color:'#10B981'}}></i>
            </div>
            <div>
              <div style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:16,fontWeight:700,color:'#10B981'}}>Achievement Verified</div>
              <div style={{fontSize:12,color:'#64748B',fontFamily:"'DM Sans',sans-serif"}}>Tamper-evident credential</div>
            </div>
          </div>
          <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'#4B5C70',padding:4}}>
            <i data-lucide="x" style={{width:18,height:18}}></i>
          </button>
        </div>

        {/* Task info */}
        <div style={{marginBottom:18}}>
          <div style={{fontSize:11,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',color:'#4B5C70',fontFamily:"'DM Sans',sans-serif",marginBottom:6}}>Task</div>
          <div style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:16,fontWeight:600,color:'#F1F5F9'}}>{task.title}</div>
          <div style={{fontSize:13,color:'#94A3B8',fontFamily:"'DM Sans',sans-serif",marginTop:4}}>{task.description}</div>
        </div>

        {/* Hash block */}
        <div style={{background:'rgba(0,194,255,0.05)',border:'1px solid rgba(0,194,255,0.15)',borderRadius:8,padding:'14px 16px',marginBottom:16}}>
          <div style={{fontSize:9,fontWeight:700,letterSpacing:'0.12em',textTransform:'uppercase',color:'#4B5C70',fontFamily:"'DM Sans',sans-serif",marginBottom:8}}>SHA-256 Integrity Hash</div>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:'#22D3EE',wordBreak:'break-all',lineHeight:1.7,userSelect:'all'}}>
            {task.hash || 'sha256:a3f8d2c19e4b7065f1a2839d4c6e8f0b2a1d3e5c7f9b0d2e4f6a8c0b2d4e6f8a0'}
          </div>
        </div>

        {/* Metadata */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:20}}>
          {[
            {label:'Verified On', value:task.verifiedDate||'Apr 10, 2026'},
            {label:'Task ID', value:task.id},
            {label:'NLP Engine', value:'v2.4.1'},
            {label:'Storage', value:'MongoDB Atlas'},
          ].map(m=>(
            <div key={m.label} style={{background:'#111827',border:'1px solid #1E2A3A',borderRadius:7,padding:'10px 12px'}}>
              <div style={{fontSize:9,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',color:'#4B5C70',fontFamily:"'DM Sans',sans-serif",marginBottom:3}}>{m.label}</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:'#94A3B8'}}>{m.value}</div>
            </div>
          ))}
        </div>

        {/* Proof link */}
        {task.proofUrl && (
          <div style={{display:'flex',alignItems:'center',gap:8,fontSize:12,color:'#64748B',fontFamily:"'DM Sans',sans-serif",marginBottom:16}}>
            <i data-lucide="external-link" style={{width:13,height:13}}></i>
            <span style={{color:'#00C2FF',cursor:'pointer'}}>{task.proofUrl}</span>
          </div>
        )}

        {/* Verify Integrity endpoint demo */}
        <VerifyIntegrityButton task={task} />

        <button onClick={onClose} style={{width:'100%',background:'#111827',border:'1px solid #2A3347',color:'#94A3B8',borderRadius:7,fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,padding:'10px',cursor:'pointer',marginTop:8}}>
          Close
        </button>
      </div>
    </div>
  );
};

Object.assign(window, { IntegrityBadge, VerifyIntegrityButton });
