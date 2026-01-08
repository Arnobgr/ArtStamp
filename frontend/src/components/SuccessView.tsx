import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Check, Download, FileArchive, Copy, RefreshCcw, ShieldCheck, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

interface ProcessingResult {
  imageBase64: string;
  originalHash: string;
  timestampDate: string;
  proofKitZip: string;
  reverseSearchWarning: boolean;
}

interface SuccessViewProps {
  result: ProcessingResult;
  onReset: () => void;
}

export const SuccessView: React.FC<SuccessViewProps> = ({ result, onReset }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopyHash = () => {
    navigator.clipboard.writeText(result.originalHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadImage = () => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${result.imageBase64}`;
    link.download = 'protected-image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadKit = () => {
    const link = document.createElement('a');
    link.href = `data:application/zip;base64,${result.proofKitZip}`;
    link.download = 'proof-kit.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
        <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center justify-center text-center space-y-4"
        >
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 mb-2">
                <Check className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-display font-semibold text-foreground">Protection Complete</h2>
            <p className="text-muted-foreground max-w-lg">
                Your artwork has been successfully timestamped on the Bitcoin blockchain.
            </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Left Column: Result Image */}
            <div className="space-y-4">
                 <Card className="overflow-hidden border-border/50 bg-secondary/5">
                    <CardContent className="p-4 relative aspect-square lg:aspect-auto lg:h-[500px] flex items-center justify-center bg-black/5 dark:bg-white/5">
                        <img 
                            src={`data:image/png;base64,${result.imageBase64}`} 
                            alt="Protected Result" 
                            className="max-w-full max-h-full object-contain shadow-sm rounded-sm"
                        />
                    </CardContent>
                 </Card>
                 <Button 
                    variant="default" 
                    size="lg" 
                    className="w-full h-12 text-base font-display shadow-sm"
                    onClick={handleDownloadImage}
                 >
                     <Download className="w-4 h-4 mr-2" /> Download Protected Image
                 </Button>
            </div>

            {/* Right Column: Proof Details */}
            <div className="space-y-8 lg:pt-2">
                
                {/* Warning if exists */}
                {result.reverseSearchWarning && (
                     <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 flex gap-3 text-yellow-600 dark:text-yellow-400">
                         <AlertTriangle className="w-5 h-5 shrink-0" />
                         <div className="text-sm">
                             <p className="font-medium">Potential Duplicates Found</p>
                             <p className="opacity-90">Similar images were found online. Ensure you are the original creator.</p>
                         </div>
                     </div>
                )}

                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-lg font-medium">
                        <ShieldCheck className="w-5 h-5 text-primary" />
                        <h3>Proof of Ownership</h3>
                    </div>
                    
                    <div className="space-y-2">
                        <Label>SHA256 Hash (Digital Fingerprint)</Label>
                        <div className="flex gap-2">
                            <Input readOnly value={result.originalHash} className="font-mono text-xs bg-muted/50" />
                            <Button variant="outline" size="icon" onClick={handleCopyHash} className="shrink-0">
                                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                            </Button>
                        </div>
                    </div>

                    <div className="bg-secondary/20 rounded-lg p-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Timestamp Date:</span>
                            <span className="font-mono">{new Date(result.timestampDate).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                             <span className="text-muted-foreground">Blockchain:</span>
                             <span className="font-medium">Bitcoin (via OpenTimestamps)</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-lg font-medium">Your Proof Kit</h3>
                    <p className="text-sm text-muted-foreground">
                        Download this kit to keep legal proof of your ownership. It contains the blockchain receipt (.ots) and verification instructions.
                    </p>
                    <Button 
                        variant="outline" 
                        size="lg" 
                        className="w-full h-12 text-base border-primary/20 hover:bg-primary/5 hover:text-primary"
                        onClick={handleDownloadKit}
                    >
                        <FileArchive className="w-4 h-4 mr-2" /> Download Proof Kit (.zip)
                    </Button>
                </div>

                <div className="border-t pt-6 border-border/50">
                    <Button variant="ghost" onClick={onReset} className="w-full text-muted-foreground hover:text-foreground">
                        <RefreshCcw className="w-4 h-4 mr-2" /> Protect Another Image
                    </Button>
                </div>
            </div>
        </div>
    </div>
  );
};
