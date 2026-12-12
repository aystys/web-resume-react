import { MailOutlined } from '@ant-design/icons'
import './FooterBar.css'

const FooterBar = () => {
  const currentYear = new Date().getFullYear()

  return (
    <div className="footer-container">
      <div className="footer-row">
        <div className="footer-col">
          <p className="copyright">© {currentYear} Your Company Name. All Rights Reserved.</p>
          <div className="contact-info">
            <MailOutlined />
            <span>
              联系邮箱：
              <a href="mailto:admin@example.com" className="email-link">
                admin@example.com
              </a>
            </span>
            <span className="divider-vertical" />
            <span>制作人：前端架构组</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FooterBar