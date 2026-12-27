"use client";

import { useState, useEffect } from 'react';
import { PageShell, type } from '@/components/SiteChrome';

const ENQUIRY_TYPES = [
  { id: 'custom', label: 'Custom software', placeholder: 'What would you like built, who is it for, and is there a deadline or budget in mind?' },
  { id: 'tenanttool', label: 'TenantTool', placeholder: 'How can we help with TenantTool?' },
  { id: 'performhub', label: 'PerformHub', placeholder: 'How can we help with PerformHub?' },
  { id: 'general', label: 'General', placeholder: '' },
] as const;

type EnquiryType = (typeof ENQUIRY_TYPES)[number]['id'];

export default function ContactForm() {
  const [enquiry, setEnquiry] = useState<EnquiryType>('general');
  const enquiryType = ENQUIRY_TYPES.find((t) => t.id === enquiry) ?? ENQUIRY_TYPES[0];
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<null | 'success' | 'error'>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    // Links such as /contact?enquiry=custom preselect the enquiry type
    const requested = new URLSearchParams(window.location.search).get('enquiry');
    if (ENQUIRY_TYPES.some((t) => t.id === requested)) setEnquiry(requested as EnquiryType);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSubmitting(true);
    setSubmitStatus(null);
    
    try {
      // Using original Formspree endpoint
      const response = await fetch('https://formspree.io/f/xrbpklvn', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          enquiry: enquiryType.label,
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          // These are Formspree-specific fields
          _replyto: formData.email,
          _subject: `[${enquiryType.label}] ${formData.subject}`
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }
      
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      setSubmitStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to send message');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'mt-1 w-full border-0 border-b border-white/40 bg-transparent px-0 py-3 text-[17px] text-white placeholder:text-white/50 focus:border-white focus:outline-none focus:ring-0';
  const labelClass = 'block text-[15px] text-white/70';

  return (
    <PageShell>
      <div className="grid gap-12 pb-12 pt-16 sm:pt-28 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <h1 className={type.title}>{enquiry === 'custom' ? 'Request custom software' : 'Get in touch'}</h1>
          <p className={`mt-8 max-w-[40ch] ${type.lead}`}>
            {enquiry === 'custom'
              ? 'Describe the problem you want solved. We will reply with questions or a proposed approach and a quote.'
              : 'Tell us what you need and we will get back to you.'}
          </p>
          <p className={`mt-6 ${type.body}`}>
            We reply within one working day. You can also email{' '}
            <a href="mailto:contact@joefergraphy.co.uk" className={type.link}>contact@joefergraphy.co.uk</a>.
          </p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          {submitStatus === 'success' ? (
            <div role="status">
              <h2 className={type.heading}>Message sent</h2>
              <p className={`mt-3 ${type.body}`}>We&apos;ll be in touch shortly.</p>
              <button type="button" onClick={() => setSubmitStatus(null)} className={`mt-8 cursor-pointer ${type.button}`}>
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              <fieldset>
                <legend className={labelClass}>Enquiry</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ENQUIRY_TYPES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={enquiry === t.id}
                      onClick={() => setEnquiry(t.id)}
                      className={`min-h-11 cursor-pointer border px-4 text-[15px] ${
                        enquiry === t.id ? 'border-white bg-white text-black' : 'border-white/40 text-white hover:border-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="name" className={labelClass}>Name</label>
                <input type="text" id="name" name="name" autoComplete="name" value={formData.name} onChange={handleChange} required className={inputClass} />
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>Email</label>
                <input type="email" id="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} required className={inputClass} />
              </div>

              <div>
                <label htmlFor="subject" className={labelClass}>Subject</label>
                <input type="text" id="subject" name="subject" value={formData.subject} onChange={handleChange} required className={inputClass} />
              </div>

              <div>
                <label htmlFor="message" className={labelClass}>Message</label>
                <textarea
                  id="message"
                  name="message"
                  rows={enquiry === 'custom' ? 6 : 4}
                  placeholder={enquiryType.placeholder}
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className={`${inputClass} resize-none`}
                />
              </div>

              {submitStatus === 'error' && (
                <div role="alert" className="border-l-2 border-white pl-4">
                  <p className="font-medium">Message not sent</p>
                  <p className={type.body}>{errorMessage || 'Please try again later.'}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                <button type="submit" disabled={isSubmitting} className={`cursor-pointer disabled:opacity-50 ${type.button}`}>
                  {isSubmitting ? 'Sending...' : 'Send message'}
                </button>
                <p className="text-[14px] text-white/60">
                  We use your details only to reply. See our <a href="/privacy/" className={type.link}>privacy policy</a>.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </PageShell>
  );
}
