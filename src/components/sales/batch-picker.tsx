"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type BatchOption = {
  _id: string;
  batchNo: string;
  expiryDate: string;
  quantityOnHand: number;
  tradePrice: number;
  retailPrice: number;
};

export function BatchPicker({
  productId,
  branchId,
  value,
  onSelect,
}: {
  productId: string;
  branchId: string;
  value: string;
  onSelect: (batch: BatchOption) => void;
}) {
  const [fetchedBatches, setFetchedBatches] = useState<BatchOption[]>([]);
  const [loading, setLoading] = useState(false);
  const batches = productId && branchId ? fetchedBatches : [];

  useEffect(() => {
    if (!productId || !branchId) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for an in-flight fetch
    setLoading(true);
    fetch(`/api/batches?productId=${productId}&branchId=${branchId}`)
      .then((res) => res.json())
      .then((data) => {
        const options: BatchOption[] = data.batches ?? [];
        setFetchedBatches(options);
        if (!value && options.length > 0) {
          onSelect(options[0]);
        }
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, branchId]);

  return (
    <Select
      value={value}
      onValueChange={(v) => {
        const batch = batches.find((b) => b._id === v);
        if (batch) onSelect(batch);
      }}
      disabled={!productId || !branchId}
    >
      <SelectTrigger className="h-8 w-full">
        <SelectValue placeholder={loading ? "Loading..." : "Select batch"} />
      </SelectTrigger>
      <SelectContent>
        {batches.map((b) => (
          <SelectItem key={b._id} value={b._id}>
            {b.batchNo} · exp {format(new Date(b.expiryDate), "MMM-yy")} · qty {b.quantityOnHand}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
