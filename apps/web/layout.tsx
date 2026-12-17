import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
​export const metadata: Metadata = {
title: 'מנהל אוסף קלפי פוקימון',
description: 'קטלוג קלפי פוקימון, מחירי שוק וניהול אוסף אישי בענן',
};
​export default function RootLayout({ children }: { children: React.ReactNode }) {
return (
<html lang="he" dir="rtl">
<body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
<header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/90 backdrop-blur">
<div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.—
