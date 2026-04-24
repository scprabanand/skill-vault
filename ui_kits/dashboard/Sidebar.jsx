// Sidebar.jsx — Fixed left navigation for Skill-Vault Dashboard
const Sidebar = ({ currentView, onNavigate, goal }) => {
  const navItems = [
    { id: 'dashboard', icon: 'layout-dashboard', label: 'Dashboard' },
    { id: 'roadmap',   icon: 'map',              label: 'Roadmap'   },
    { id: 'verify',    icon: 'upload',            label: 'Submit Proof' },
    { id: 'badges',    icon: 'shield-check',      label: 'Achievements' },
  ];

  return (
    <aside style={sidebarStyles.aside}>
      {/* Logo */}
      <div style={sidebarStyles.logo}>
        <div style={sidebarStyles.logoIcon}>
          <i data-lucide="shield-check" style={{width:16,height:16,color:'#00C2FF'}}></i>
        </div>
        <div>
          <div style={sidebarStyles.logoText}>Skill-Vault</div>
          <div style={sidebarStyles.logoSub}>Orchestrator</div>
        </div>
      </div>

      {/* Goal indicator */}
      {goal && (
        <div style={sidebarStyles.goalBox}>
          <div style={sidebarStyles.goalLabel}>ACTIVE GOAL</div>
          <div style={sidebarStyles.goalText}>{goal}</div>
        </div>
      )}

      {/* Nav */}
      <nav style={{flex:1}}>
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            style={{
              ...sidebarStyles.navItem,
              ...(currentView === item.id ? sidebarStyles.navItemActive : {})
            }}
          >
            <i data-lucide={item.icon} style={{width:16,height:16,flexShrink:0}}></i>
            {item.label}
          </button>
        ))}
      </nav>

      {/* User */}
      <div style={sidebarStyles.userRow}>
        <div style={sidebarStyles.avatar}>S</div>
        <div>
          <div style={sidebarStyles.userName}>Student</div>
          <div style={sidebarStyles.userEmail}>student@vault.ai</div>
        </div>
      </div>
    </aside>
  );
};

const sidebarStyles = {
  aside: {
    width: 228, minWidth: 228, height: '100vh', background: '#111827',
    borderRight: '1px solid #1E2A3A', display: 'flex', flexDirection: 'column',
    padding: '20px 12px', gap: 4, position: 'fixed', left: 0, top: 0, bottom: 0,
    zIndex: 10,
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '4px 8px 20px',
    borderBottom: '1px solid #1E2A3A', marginBottom: 12,
  },
  logoIcon: {
    width: 32, height: 32, background: 'rgba(0,194,255,0.1)', borderRadius: 7,
    border: '1px solid rgba(0,194,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14,
    color: '#F1F5F9', lineHeight: 1.2,
  },
  logoSub: {
    fontFamily: "'Space Grotesk', sans-serif", fontWeight: 400, fontSize: 11,
    color: '#00C2FF', lineHeight: 1,
  },
  goalBox: {
    background: 'rgba(0,194,255,0.06)', border: '1px solid rgba(0,194,255,0.15)',
    borderRadius: 7, padding: '10px 12px', marginBottom: 16,
  },
  goalLabel: {
    fontFamily: "'DM Sans', sans-serif", fontSize: 9, fontWeight: 700,
    letterSpacing: '0.1em', color: '#4B5C70', textTransform: 'uppercase', marginBottom: 4,
  },
  goalText: {
    fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: '#94A3B8', lineHeight: 1.4,
  },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 12px',
    borderRadius: 6, background: 'none', border: 'none', cursor: 'pointer',
    fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500,
    color: '#64748B', textAlign: 'left', transition: 'all 150ms ease', marginBottom: 2,
  },
  navItemActive: {
    background: 'rgba(0,194,255,0.1)', color: '#00C2FF', border: '1px solid rgba(0,194,255,0.15)',
  },
  userRow: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '12px 8px 0',
    borderTop: '1px solid #1E2A3A', marginTop: 8,
  },
  avatar: {
    width: 30, height: 30, borderRadius: '50%', background: 'rgba(0,194,255,0.15)',
    border: '1px solid rgba(0,194,255,0.3)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 700, fontSize: 13, color: '#00C2FF',
  },
  userName:  { fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, color: '#F1F5F9' },
  userEmail: { fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: '#4B5C70' },
};

Object.assign(window, { Sidebar });
