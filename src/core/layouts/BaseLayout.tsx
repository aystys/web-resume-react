import { ReactNode } from 'react'
import NavBar from './NavBar'
import FooterBar from './FooterBar'
import './BaseLayout.css'

interface BaseLayoutProps {
  children: ReactNode
  header?: ReactNode
}

const BaseLayout = ({ children, header }: BaseLayoutProps) => {
  return (
    <div className="base-layout">
      <header className="base-header">
        {header}
        <NavBar />
      </header>
      <main className="base-main">
        {children}
      </main>
      <footer className="base-footer">
        <FooterBar />
      </footer>
    </div>
  )
}

export default BaseLayout