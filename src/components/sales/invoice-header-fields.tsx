"use client";

import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Customer = { _id: string; shopName: string; area: string };
type Salesman = { _id: string; name: string };

export function InvoiceHeaderFields({
  invoiceNo,
  invoiceDate,
  customerId,
  customerLabel,
  salesmanId,
  area,
  remarks,
  customers,
  salesmen,
  readOnly = false,
  onCustomerChange,
  onSalesmanChange,
  onAreaChange,
  onRemarksChange,
}: {
  invoiceNo?: string;
  invoiceDate: string;
  customerId: string;
  customerLabel: string;
  salesmanId: string;
  area: string;
  remarks: string;
  customers: Customer[];
  salesmen: Salesman[];
  readOnly?: boolean;
  onCustomerChange: (customer: Customer) => void;
  onSalesmanChange: (id: string) => void;
  onAreaChange: (area: string) => void;
  onRemarksChange: (remarks: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-4 rounded-md border p-4 md:grid-cols-3">
      <div className="space-y-2">
        <Label>Invoice No</Label>
        <Input value={invoiceNo ?? "Assigned on save"} disabled />
      </div>
      <div className="space-y-2">
        <Label>Date</Label>
        <Input value={invoiceDate} disabled />
      </div>
      <div className="space-y-2">
        <Label>Customer</Label>
        {readOnly ? (
          <Input value={customerLabel} disabled />
        ) : (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={<Button variant="outline" role="combobox" className="w-full justify-between font-normal" />}
            >
              <span className="truncate">{customerLabel || "Select customer"}</span>
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </PopoverTrigger>
            <PopoverContent className="w-72 p-0">
              <Command>
                <CommandInput placeholder="Search customer..." />
                <CommandList>
                  <CommandEmpty>No customers found.</CommandEmpty>
                  <CommandGroup>
                    {customers.map((c) => (
                      <CommandItem
                        key={c._id}
                        value={c.shopName}
                        onSelect={() => {
                          onCustomerChange(c);
                          setOpen(false);
                        }}
                      >
                        <Check className={cn("mr-2 h-4 w-4", customerId === c._id ? "opacity-100" : "opacity-0")} />
                        {c.shopName} <span className="ml-2 text-xs text-muted-foreground">({c.area})</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        )}
      </div>
      <div className="space-y-2">
        <Label>Salesman *</Label>
        {readOnly ? (
          <Input value={salesmen.find((s) => s._id === salesmanId)?.name ?? ""} disabled />
        ) : (
          <Select value={salesmanId} onValueChange={(v) => v && onSalesmanChange(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select salesman" />
            </SelectTrigger>
            <SelectContent>
              {salesmen.map((s) => (
                <SelectItem key={s._id} value={s._id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <div className="space-y-2">
        <Label>Area</Label>
        <Input value={area} disabled={readOnly} onChange={(e) => onAreaChange(e.target.value)} />
      </div>
      <div className="space-y-2 md:col-span-3">
        <Label>Remarks</Label>
        <Textarea
          value={remarks}
          disabled={readOnly}
          onChange={(e) => onRemarksChange(e.target.value)}
          rows={2}
        />
      </div>
    </div>
  );
}
