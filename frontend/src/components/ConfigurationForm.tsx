import React from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Card, CardContent } from './ui/card';
import { X, Check } from 'lucide-react';
import { motion } from 'framer-motion';

interface FormData {
  watermarkText: string;
  watermarkEnabled: boolean;
  watermarkPosition: string;
  watermarkOpacity: number;
  artistName: string;
  website: string;
  creatorConfirmation: boolean;
}

interface ConfigurationFormProps {
  file: File;
  previewUrl: string;
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  onCancel: () => void;
  onSubmit: () => void;
}

export const ConfigurationForm: React.FC<ConfigurationFormProps> = ({
  file,
  previewUrl,
  formData,
  setFormData,
  onCancel,
  onSubmit
}) => {
  const handleChange = (field: keyof FormData, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isValid = formData.artistName.trim().length > 0 && formData.creatorConfirmation;

  return (
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Left Column: Image Preview */}
        <div className="flex flex-col gap-4">
             <Card className="overflow-hidden border-border/50 bg-secondary/5">
                <CardContent className="p-4 relative aspect-square lg:aspect-auto lg:h-[600px] flex items-center justify-center bg-black/5 dark:bg-white/5">
                    <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className="max-w-full max-h-full object-contain shadow-sm rounded-sm"
                    />
                </CardContent>
             </Card>
             <div className="flex justify-between items-center text-sm text-muted-foreground px-1">
                 <span className="truncate max-w-[200px] font-medium">{file.name}</span>
                 <span className="font-mono text-xs">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
             </div>
             <Button variant="ghost" size="sm" onClick={onCancel} className="self-start text-muted-foreground hover:text-destructive">
                 <X className="w-4 h-4 mr-2" /> Choose different file
             </Button>
        </div>

        {/* Right Column: Configuration Form */}
        <div className="space-y-8 lg:pt-4">
            <div className="space-y-2">
                <h2 className="text-3xl font-display font-semibold text-foreground">Configure Protection</h2>
                <p className="text-muted-foreground">
                    Add details to generate your blockchain proof of ownership.
                </p>
            </div>

            <div className="space-y-6">
                <div className="grid gap-2">
                    <Label htmlFor="artistName">Artist Name <span className="text-destructive">*</span></Label>
                    <Input 
                        id="artistName" 
                        placeholder="e.g. Jane Doe" 
                        value={formData.artistName}
                        onChange={(e) => handleChange('artistName', e.target.value)}
                        className="h-11"
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="website">Website / Portfolio (Optional)</Label>
                    <Input 
                        id="website" 
                        placeholder="e.g. janedoe.art" 
                        value={formData.website}
                        onChange={(e) => handleChange('website', e.target.value)}
                        className="h-11"
                    />
                </div>
            </div>

            <div className="space-y-6 border-t pt-6 border-border/50">
                <div className="flex items-center justify-between">
                     <Label htmlFor="watermark-toggle" className="text-lg font-medium cursor-pointer">
                        Add Visible Watermark
                     </Label>
                     <input
                        id="watermark-toggle"
                        type="checkbox"
                        className="h-6 w-6 rounded border-primary text-primary focus:ring-primary accent-primary cursor-pointer"
                        checked={formData.watermarkEnabled}
                        onChange={(e) => handleChange('watermarkEnabled', e.target.checked)}
                     />
                </div>
                
                <motion.div 
                    initial={false}
                    animate={{ height: formData.watermarkEnabled ? 'auto' : 0, opacity: formData.watermarkEnabled ? 1 : 0 }}
                    className="overflow-hidden"
                >
                    <div className="space-y-5 pl-1 pt-1 pb-2">
                        <div className="grid gap-2">
                            <Label htmlFor="watermarkText">Watermark Text</Label>
                            <Input 
                                id="watermarkText" 
                                placeholder="@username or Copyright" 
                                value={formData.watermarkText}
                                onChange={(e) => handleChange('watermarkText', e.target.value)}
                            />
                        </div>

                        <div className="grid gap-2">
                             <Label htmlFor="watermarkPosition">Position</Label>
                             <div className="relative">
                                 <select
                                    id="watermarkPosition"
                                    className="flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={formData.watermarkPosition}
                                    onChange={(e) => handleChange('watermarkPosition', e.target.value)}
                                 >
                                    <option value="bottom-right">Bottom Right</option>
                                    <option value="bottom-left">Bottom Left</option>
                                    <option value="center">Center</option>
                                    <option value="top-right">Top Right</option>
                                    <option value="top-left">Top Left</option>
                                 </select>
                                 {/* Chevron Icon for Select */}
                                 <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-muted-foreground">
                                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.18179 6.18181C4.35753 6.00608 4.64245 6.00608 4.81819 6.18181L7.49999 8.86362L10.1818 6.18181C10.3575 6.00608 10.6424 6.00608 10.8182 6.18181C10.9939 6.35755 10.9939 6.64247 10.8182 6.81821L7.81819 9.81821C7.73379 9.9026 7.61934 9.95001 7.49999 9.95001C7.38064 9.95001 7.26618 9.9026 7.18179 9.81821L4.18179 6.81821C4.00605 6.64247 4.00605 6.35755 4.18179 6.18181Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
                                 </div>
                             </div>
                        </div>

                        <div className="grid gap-4">
                            <div className="flex justify-between">
                                <Label>Opacity</Label>
                                <span className="text-sm font-mono text-muted-foreground">{formData.watermarkOpacity}%</span>
                            </div>
                            <Slider 
                                defaultValue={[50]} 
                                max={100} 
                                step={1} 
                                value={[formData.watermarkOpacity]}
                                onValueChange={(vals) => handleChange('watermarkOpacity', vals[0])}
                                className="py-2"
                            />
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="space-y-4 border-t pt-6 border-border/50">
                 <div className="flex items-start gap-3 p-4 rounded-lg bg-secondary/30 border border-border/50">
                    <input
                        id="creatorConfirmation"
                        type="checkbox"
                        className="mt-1 h-5 w-5 rounded border-primary text-primary focus:ring-primary accent-primary cursor-pointer shrink-0"
                        checked={formData.creatorConfirmation}
                        onChange={(e) => handleChange('creatorConfirmation', e.target.checked)}
                     />
                     <div className="space-y-1">
                        <Label htmlFor="creatorConfirmation" className="text-sm font-medium leading-none cursor-pointer">
                            Confirmation of Originality
                        </Label>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            I certify that I am the original creator of this image. I understand that timestamping stolen art is a violation of the Terms of Service.
                        </p>
                     </div>
                 </div>
            </div>

            <Button 
                size="lg" 
                className="w-full h-12 text-base font-display shadow-lg transition-all hover:scale-[1.01]" 
                onClick={onSubmit}
                disabled={!isValid}
            >
                <Check className="w-5 h-5 mr-2" /> Generate Proof of Ownership
            </Button>
        </div>
    </div>
  );
};
