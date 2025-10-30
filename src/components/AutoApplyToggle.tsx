import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useSubscription } from "@/hooks/useSubscription";

interface AutoApplyToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

const AutoApplyToggle: React.FC<AutoApplyToggleProps> = ({ enabled, onToggle }) => {
  const [open, setOpen] = useState(false);
  const { hasActiveSubscription } = useSubscription();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={enabled ? 'default' : 'outline'}>
          Auto Apply: {enabled ? 'On' : 'Off'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        {/* Subscription Cards */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
          {/* $1 Card */}
          <div className="flex-1 border rounded-lg p-4 shadow hover:shadow-lg transition-shadow bg-white text-center">
            <div className="text-3xl font-bold mb-2">$1</div>
            <div className="font-semibold mb-1">Basic</div>
            <div className="text-sm text-muted-foreground mb-4">Access auto-apply for 1 week</div>
            <Button variant="default" className="w-full">Subscribe</Button>
          </div>
          {/* $2 Card */}
          <div className="flex-1 border rounded-lg p-4 shadow hover:shadow-lg transition-shadow bg-white text-center">
            <div className="text-3xl font-bold mb-2">$2</div>
            <div className="font-semibold mb-1">Standard</div>
            <div className="text-sm text-muted-foreground mb-4">Access auto-apply for 1 month</div>
            <Button variant="default" className="w-full">Subscribe</Button>
          </div>
          {/* $3 Card */}
          <div className="flex-1 border rounded-lg p-4 shadow hover:shadow-lg transition-shadow bg-white text-center">
            <div className="text-3xl font-bold mb-2">$3</div>
            <div className="font-semibold mb-1">Premium</div>
            <div className="text-sm text-muted-foreground mb-4">Access auto-apply for 3 months</div>
            <Button variant="default" className="w-full">Subscribe</Button>
          </div>
        </div>
        {/* End Subscription Cards */}
        <DialogHeader>
          <DialogTitle>Auto Apply to Jobs</DialogTitle>
          <DialogDescription>
            Enable this feature to let the system automatically apply you to jobs that match your skills (80%+ match). You can turn this off anytime.
          </DialogDescription>
        </DialogHeader>
        {hasActiveSubscription ? (
          <div className="flex justify-center my-4">
            <Button
              variant={enabled ? 'default' : 'outline'}
              onClick={() => {
                onToggle(!enabled);
                setOpen(false);
              }}
            >
              {enabled ? 'Turn Off' : 'Turn On'} Auto Apply
            </Button>
          </div>
        ) : (
          <div className="my-4 text-center text-sm text-muted-foreground">
            Auto-apply is available for subscribers only.<br />
            <a href="/suscription/Suscribe" className="inline-block mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">Upgrade Subscription</a>
          </div>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AutoApplyToggle; 