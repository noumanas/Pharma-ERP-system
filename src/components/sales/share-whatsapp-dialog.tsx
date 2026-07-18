"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { buildWhatsAppShareUrl } from "@/lib/sales/share-text";

export function ShareWhatsAppDialog({
  defaultPhone,
  shareText,
}: {
  defaultPhone?: string;
  shareText: string;
}) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(defaultPhone ?? "");

  function handleSend() {
    if (!phone.trim()) return;
    window.open(buildWhatsAppShareUrl(phone, shareText), "_blank", "noopener,noreferrer");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <MessageCircle className="size-4" />
        Share on WhatsApp
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share invoice on WhatsApp</DialogTitle>
          <DialogDescription>
            Enter the recipient&apos;s WhatsApp number with country code (e.g. 923001234567).
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label>WhatsApp Number</Label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="923001234567"
            inputMode="tel"
          />
        </div>
        <DialogFooter>
          <Button onClick={handleSend} disabled={!phone.trim()}>
            Send via WhatsApp
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
