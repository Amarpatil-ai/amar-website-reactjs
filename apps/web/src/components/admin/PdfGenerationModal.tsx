import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PdfGenerationModalProps {
  isOpen: boolean;
  progress: number;
  status: string;
}

export function PdfGenerationModal({ isOpen, progress, status }: PdfGenerationModalProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    if (isOpen) {
      // Animate progress smoothly
      const interval = setInterval(() => {
        setAnimatedProgress((prev) => {
          if (prev >= progress) {
            clearInterval(interval);
            return progress;
          }
          return Math.min(prev + 2, progress);
        });
      }, 50);
      return () => clearInterval(interval);
    } else {
      setAnimatedProgress(0);
    }
  }, [isOpen, progress]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-md rounded-2xl bg-[#1a1a1a] p-8 shadow-2xl"
            >
              {/* Loading Icon with Circular Progress */}
              <div className="mb-6 flex justify-center">
                <div className="relative">
                  {/* Circular Progress Ring */}
                  <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                    {/* Background Circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="#2a2a2a"
                      strokeWidth="8"
                    />
                    {/* Progress Circle */}
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="url(#pdfGradient)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: animatedProgress / 100 }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                    />
                    <defs>
                      <linearGradient id="pdfGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#8B3DB8" />
                        <stop offset="100%" stopColor="#C3205D" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* PDF Icon */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg
                      className="h-12 w-12 text-[#C3205D]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Title */}
              <h3 className="mb-2 text-center text-2xl font-bold text-white">
                Generating Your Resume PDF
              </h3>

              {/* Status Message */}
              <p className="mb-6 text-center text-sm text-[#CCCCCC]">{status}</p>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#4A4A4A]">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, #8B3DB8 0%, #C3205D 100%)',
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${animatedProgress}%` }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  />
                </div>
                <p className="mt-2 text-center text-xs text-[#AAAAAA]">
                  {Math.round(animatedProgress)}% complete
                </p>
              </div>

              {/* Humorous Message */}
              <p className="text-center text-xs text-[#AAAAAA]">
                Great resumes don't write themselves. Oh wait... 😉
              </p>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
