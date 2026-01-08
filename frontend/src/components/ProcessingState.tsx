import { Loader2 } from 'lucide-react';

export const ProcessingState = () => {
  return (
    <div className="w-full flex flex-col items-center justify-center py-24 space-y-6">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
        <Loader2 className="w-16 h-16 text-primary animate-spin relative z-10" />
      </div>
      
      <div className="text-center space-y-2">
        <h3 className="text-2xl font-display font-medium text-foreground">
          Generating blockchain timestamp...
        </h3>
        <p className="text-muted-foreground max-w-sm mx-auto">
          Securing your artwork on the Bitcoin blockchain. This usually takes 2-3 seconds.
        </p>
      </div>
    </div>
  );
};
