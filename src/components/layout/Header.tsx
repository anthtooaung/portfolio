import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, List, X } from '@phosphor-icons/react';
import { useState } from 'react';
import { useScrollSpy } from '@/hooks/useScrollSpy';

import { Brand } from '@/components/shared/Portrait';
const sections = ['home', 'about', 'projects', 'contact'];
const pages = ['certificates'];

export function Header() {
  const { pathname, key } = useLocation();
  const active = useScrollSpy(sections, pathname);
  const [menuKey, setMenuKey] = useState<string | null>(null);
  const open = menuKey === key;
  return (
    <header
      className="mast"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMenuKey(null);
      }}
    >
      <div className="wrap bar">
        <Brand />
        <nav
          aria-label="Main"
          onClick={() => setMenuKey(null)}
          id="navigation"
          className={open ? 'expanded' : ''}
        >
          {[...sections, ...pages].map((name) => (
            <Link
              key={name}
              to={pages.includes(name) ? '/' + name : '/#' + name}
              aria-current={
                (
                  pathname === '/'
                    ? active === name
                    : pathname.startsWith('/' + name)
                )
                  ? 'location'
                  : undefined
              }
            >
              {name}
            </Link>
          ))}
        </nav>
        <Link className="pill" to="/#contact">
          Contact <ArrowUpRight weight="bold" />
        </Link>
        <button
          className="toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setMenuKey(open ? null : key)}
        >
          {open ? <X /> : <List />}
        </button>
      </div>
    </header>
  );
}
