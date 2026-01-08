import { Link } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import { Layout } from '../components/Layout';
import { Button } from '@/components/ui/button';
import { Shield, Lock, Eye, ArrowRight } from 'lucide-react';

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50, damping: 20 } },
};

export const Home = () => {
  return (
    <Layout>
      <div className="relative overflow-hidden min-h-[calc(100vh-3.5rem)] flex flex-col justify-center">
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.03] dark:opacity-[0.05]">
           <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M0 100 C 20 0 50 0 100 100" stroke="currentColor" fill="none" strokeWidth="0.5" />
              <path d="M0 0 C 50 100 80 100 100 0" stroke="currentColor" fill="none" strokeWidth="0.5" />
              <circle cx="50" cy="50" r="30" stroke="currentColor" fill="none" strokeWidth="0.2" />
           </svg>
        </div>

        <section className="container relative z-10 px-4 py-8 md:py-12 text-center max-w-5xl mx-auto">
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-6"
          >
            {/* Badge */}
            <motion.div variants={item} className="flex justify-center">
              <span className="px-3 py-1 text-xs font-semibold tracking-[0.2em] uppercase border rounded-full text-primary border-primary/30 bg-primary/5 backdrop-blur-sm">
                For the AI Art Community
              </span>
            </motion.div>

            {/* Headline */}
            <motion.div variants={item} className="space-y-3">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-display text-foreground leading-tight">
                The Missing 'Source File' <br className="hidden sm:block" />
                for Your{' '}
                <span className="text-primary italic relative inline-block">
                  AI Art
                  <svg className="absolute -bottom-1 left-0 w-full h-2 text-primary/30" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 10 100 5" stroke="currentColor" fill="none" strokeWidth="2" />
                  </svg>
                </span>
              </h1>
              <p className="max-w-2xl mx-auto text-muted-foreground text-base sm:text-lg leading-relaxed font-light">
                Secure your digital legacy. Timestamp your artwork on the Bitcoin blockchain. 
                <span className="inline-block ml-1 font-medium text-foreground">Free. Private. Permanent.</span>
              </p>
            </motion.div>

            {/* CTA */}
            <motion.div variants={item} className="pt-2 pb-4">
              <Link to="/workspace">
                <Button size="lg" className="h-11 px-8 text-base shadow-md bg-primary hover:bg-primary/90 text-primary-foreground transition-all hover:scale-105 rounded-full border border-primary/20 relative overflow-hidden group">
                  <span className="relative z-10 flex items-center gap-2 font-display tracking-wide">
                    Protect Your Art Now <ArrowRight className="w-4 h-4" />
                  </span>
                </Button>
              </Link>
            </motion.div>

            {/* Trust Badges */}
            <motion.div variants={item} className="pt-4 flex flex-wrap justify-center gap-6 md:gap-12 opacity-90">
              <div className="flex items-center gap-3 bg-background/50 p-2 rounded-lg backdrop-blur-[2px]">
                <Shield className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <h3 className="font-display font-bold text-sm">Zero Storage</h3>
                  <p className="text-xs text-muted-foreground hidden sm:block">Stateless processing</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-background/50 p-2 rounded-lg backdrop-blur-[2px]">
                <Lock className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <h3 className="font-display font-bold text-sm">Blockchain Verified</h3>
                  <p className="text-xs text-muted-foreground hidden sm:block">Bitcoin anchored</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-background/50 p-2 rounded-lg backdrop-blur-[2px]">
                 <Eye className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <h3 className="font-display font-bold text-sm">Open Source</h3>
                  <p className="text-xs text-muted-foreground hidden sm:block">Fully transparent</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Feature Callout */}
        <div className="container px-4 mt-8 md:mt-12 max-w-4xl mx-auto text-center opacity-80">
             <div className="w-24 h-px bg-primary/30 mx-auto mb-6" />
             <p className="text-sm md:text-base text-muted-foreground italic font-serif">
                "The only tool built specifically for AI artists who need proof without project files."
             </p>
        </div>
      </div>
    </Layout>
  );
};
