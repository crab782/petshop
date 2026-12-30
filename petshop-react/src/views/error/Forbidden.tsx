import { Link, useSearchParams } from 'react-router-dom'

const Forbidden: React.FC = () => {
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'

  const loginLinks = [
    { label: '用户端登录', to: '/login' },
    { label: '商户端登录', to: '/merchant/login' },
    { label: '平台端登录', to: '/admin/login' },
  ]

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 48, margin: 0 }}>403</h1>
      <p style={{ fontSize: 18 }}>无权访问该页面</p>
      <p style={{ fontSize: 14, color: '#666' }}>如需切换到其他端，请通过对应登录页进入</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {loginLinks.map((link) => (
          <Link key={link.to} to={link.to} style={{ padding: '8px 16px', border: '1px solid #d9d9d9', borderRadius: 4, textDecoration: 'none', color: '#1677ff' }}>
            {link.label}
          </Link>
        ))}
      </div>
      <Link to={redirect} style={{ fontSize: 14, color: '#999' }}>返回原页面</Link>
    </div>
  )
}

export default Forbidden