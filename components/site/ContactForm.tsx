"use client";

import { useState } from 'react';
import Link from 'next/link';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    projectType: 'Web System Development',
    preferredContact: 'Email',
    budgetRange: 'Not sure yet',
    timeline: 'Exploring options',
    message: ''
  });
  
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setStatus("success");
        setFormData({ name: '', company: '', email: '', phone: '', projectType: 'Web System Development', preferredContact: 'Email', budgetRange: 'Not sure yet', timeline: 'Exploring options', message: '' });
      } else {
        setStatus("error");
      }
    } catch (error) {
      console.error("Submission failed", error);
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto z-10 relative">
        <div className="text-center md:text-left mb-16">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
            Start a project
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl">
            Start a software project in Ghana with NapsterTec Group, or reach the team directly. Tell us what you need built, or review our <Link href="/services" className="text-blue-400 underline">services</Link> and <Link href="/portfolio" className="text-blue-400 underline">portfolio</Link> first.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* LEFT COLUMN: Direct Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Address Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-5 sm:p-8 rounded-2xl flex items-start gap-4 hover:border-blue-500/30 transition-all">
              <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg shrink-0">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Headquarters</h2>
                <p className="text-slate-400">Tamale, Northern Region<br/>Ghana</p>
              </div>
            </div>

            {/* Phone/WhatsApp Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-5 sm:p-8 rounded-2xl flex items-start gap-4 hover:border-blue-500/30 transition-all">
              <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg shrink-0">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Direct Line / WhatsApp</h2>
                {/* INSERT YOUR OFFICIAL WHATSAPP NUMBER BELOW */}
                <a href="https://wa.me/233599097756" className="text-cyan-300 underline">+233 59 909 7756</a>
                <p className="text-xs text-slate-500 mt-1">Available Mon-Fri, 8am - 6pm GMT</p>
              </div>
            </div>

            {/* Email Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-5 sm:p-8 rounded-2xl flex items-start gap-4 hover:border-blue-500/30 transition-all">
              <div className="p-3 bg-blue-500/10 text-blue-500 rounded-lg shrink-0">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Email</h2>
                <a href="mailto:hello@napstertec.com" className="break-all text-cyan-300 underline">hello@napstertec.com</a>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: The Lead Engine */}
          <div className="lg:col-span-7 bg-[linear-gradient(160deg,#0b2a55,#0b1224_45%)] border border-blue-500/30 p-4 sm:p-6 md:p-10 rounded-3xl shadow-2xl backdrop-blur-sm">
            <h2 className="text-2xl font-bold text-white mb-8 border-b border-slate-800 pb-4">Your project</h2>
            
            {status === "success" ? (
              <div className="text-center py-12">
                <div className="inline-block p-4 rounded-full bg-blue-500/10 text-blue-500 mb-4">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Message sent</h3>
                <p className="text-slate-400">We have your message and will get in touch shortly.</p>
                <button onClick={() => setStatus("idle")} className="mt-8 text-blue-400 hover:text-blue-300 text-sm font-semibold transition-colors">
                  Send another message &rarr;
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Full Name</label>
                    <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Company / Organization</label>
                    <input type="text" value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" placeholder="Company name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Email Address</label>
                    <input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" placeholder="john@company.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Phone / WhatsApp</label>
                    <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" placeholder="+233 59 909 7756" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Area of Interest</label>
                  <select value={formData.projectType} onChange={(e) => setFormData({...formData, projectType: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all appearance-none">
                    <option>Web System Development</option>
                    <option>AI & Trading Bot Automation</option>
                    <option>Telecom & Data API Integration</option>
                    <option>Logistics & Cross-Border Tech</option>
                    <option>Cybersecurity & OSINT Audit</option>
                    <option>Other / Consultation</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Preferred Contact</label>
                    <select value={formData.preferredContact} onChange={(e) => setFormData({...formData, preferredContact: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all appearance-none">
                      <option>Email</option>
                      <option>Phone call</option>
                      <option>WhatsApp</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Budget Range</label>
                    <select value={formData.budgetRange} onChange={(e) => setFormData({...formData, budgetRange: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all appearance-none">
                      <option>Not sure yet</option>
                      <option>Under GHS 10,000</option>
                      <option>GHS 10,000 – 50,000</option>
                      <option>GHS 50,000+</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Target Timeline</label>
                    <select value={formData.timeline} onChange={(e) => setFormData({...formData, timeline: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all appearance-none">
                      <option>Exploring options</option>
                      <option>Within 30 days</option>
                      <option>1–3 months</option>
                      <option>3–6 months</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Project Details</label>
                  <textarea required rows={4} value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" placeholder="Tell us about the architecture you need built..."></textarea>
                </div>

                {status === "error" && <p className="text-red-400 text-sm">Your message was not sent. Please try again, or contact us on WhatsApp.</p>}

                <button disabled={status === "loading"} type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] disabled:opacity-50 flex justify-center items-center">
                  {status === "loading" ? "Sending..." : "Send message"}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
