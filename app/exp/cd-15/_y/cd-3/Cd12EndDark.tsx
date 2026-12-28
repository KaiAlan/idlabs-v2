'use client';

import { useEffect } from 'react';

// /exp/cd-12-end: the page's dark from the start (html[data-cd10-dark], as the deck sets it on the full page, cd10-stack.css)
export default function Cd12EndDark() {
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-cd10-dark', '');
    return () => html.removeAttribute('data-cd10-dark');
  }, []);
  return null;
}
