import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// The same block after plankui-design: theme tokens, one primary action, real copy, PlankUI's Select.
export function After() {
  return (
    <section aria-labelledby="pricing-title" className="rounded-panel border border-rule bg-paper p-8">
      <h2 id="pricing-title" className="text-3xl">Pricing</h2>
      <p className="mt-2 max-w-sm text-ink-2">One plan per team. Status page, alerts and on-call rota included.</p>
      <Card className="mt-6 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Team</p>
            <p className="mt-1 text-sm text-muted">50 monitors, custom domain, SMS alerts</p>
          </div>
          <Badge variant="accent">Yearly saves 2 months</Badge>
        </div>
        <p className="mt-6 font-display text-4xl tabular-nums">
          $24 <span className="text-sm text-muted">a month</span>
        </p>
        <AfterRegion />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button>Start free trial</Button>
          <Button variant="outline">Compare plans</Button>
        </div>
      </Card>
    </section>
  );
}

export function AfterRegion() {
  return (
    <Field label="Data region" className="mt-6 max-w-56">
      <Select defaultValue="fra">
        <SelectTrigger aria-label="Data region"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="fra">Frankfurt</SelectItem>
          <SelectItem value="lhr">London</SelectItem>
          <SelectItem value="iad">Washington, D.C.</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
