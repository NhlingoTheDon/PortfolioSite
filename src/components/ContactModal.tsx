import { FormEvent, useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  initialTopic?: string;
  onClose: () => void;
}

const projectTopics = [
  'Web Design',
  'Development',
  'Brand Identity',
  'Full Package',
];

export function ContactModal({ isOpen, initialTopic, onClose }: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Web Design');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setSubmitted(false);
      if (initialTopic && projectTopics.includes(initialTopic)) {
        setTopic(initialTopic);
      }
    }
  }, [isOpen, initialTopic]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setName('');
    setEmail('');
    setDetails('');
    setError('');
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[500px] rounded-2xl bg-[#0A0A0A] border border-[#262626] p-6 sm:p-8 animate-slide-up">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="contact-modal-title"
              className="text-[24px] font-medium tracking-[-0.02em] text-white"
            >
              {submitted ? 'Inquiry Received' : 'Start Your Project'}
            </h2>
            <p className="mt-1.5 text-[14px] text-[#9E9E9E]">
              {submitted
                ? 'Thanks for reaching out. We will reply within 24 hours.'
                : 'Tell us about what you are building and how we can help.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full bg-[#141414] border border-[#2A2A2A] text-[#C4C4C4] hover:text-white hover:border-[#525252] inline-flex items-center justify-center shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {submitted ? (
          <div className="mt-8">
            <div className="w-11 h-11 rounded-full bg-white text-black inline-flex items-center justify-center">
              <Check className="w-5 h-5" strokeWidth={2.25} />
            </div>
            <dl className="mt-6 space-y-2.5 text-[14px] border-t border-[#1F1F1F] pt-5">
              <div className="flex justify-between gap-4">
                <dt className="text-[#8E8E8E]">Name</dt>
                <dd className="text-white font-medium text-right">{name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8E8E8E]">Email</dt>
                <dd className="text-white font-medium text-right break-all">{email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8E8E8E]">Service</dt>
                <dd className="text-white font-medium text-right">{topic}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-8 w-full h-[48px] rounded-full bg-white text-black text-[15px] font-semibold transition-colors duration-150 hover:bg-[#EAEAEA] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <div>
              <label className="block text-[13px] font-medium text-[#C4C4C4] mb-2">
                Service
              </label>
              <div className="flex flex-wrap gap-2">
                {projectTopics.map((item) => {
                  const active = topic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                        active
                          ? 'bg-white text-black border-white'
                          : 'bg-[#121212] text-[#C4C4C4] border-[#2A2A2A] hover:border-[#4A4A4A] hover:text-white'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inquiry-name"
                  className="block text-[13px] font-medium text-[#C4C4C4] mb-1.5"
                >
                  Name
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full h-[44px] px-3.5 rounded-lg bg-[#121212] border border-[#2A2A2A] text-[14px] text-white placeholder:text-[#666666] focus:outline-none focus:border-white transition-colors duration-150"
                />
              </div>
              <div>
                <label
                  htmlFor="inquiry-email"
                  className="block text-[13px] font-medium text-[#C4C4C4] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="inquiry-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="alex@company.com"
                  className="w-full h-[44px] px-3.5 rounded-lg bg-[#121212] border border-[#2A2A2A] text-[14px] text-white placeholder:text-[#666666] focus:outline-none focus:border-white transition-colors duration-150"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inquiry-details"
                className="block text-[13px] font-medium text-[#C4C4C4] mb-1.5"
              >
                Project brief
              </label>
              <textarea
                id="inquiry-details"
                rows={3}
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="Share your goals, timeline, or website link."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#121212] border border-[#2A2A2A] text-[14px] text-white placeholder:text-[#666666] focus:outline-none focus:border-white transition-colors duration-150 resize-none"
              />
            </div>

            {error && (
              <p className="text-[13px] text-[#F87171]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-[48px] rounded-full bg-white text-black text-[15px] font-semibold transition-all duration-150 hover:bg-[#EAEAEA] active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
            >
              Send Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
