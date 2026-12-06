import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/label";
import { Sparkline } from "@/components/ui/sparkline";
import { Switch } from "@/components/ui/switch";
import { ActivityIcon, BriefcaseIcon, ClockIcon, GaugeIcon, MailIcon, MapPinIcon, MessageIcon, ThumbsUpIcon } from "@plankui/icons";

// The same four cards after plankui-design: tokens, one action each, real copy, PlankUI parts.
export function AfterCards() {
  return (
    <>
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm text-muted"><GaugeIcon className="size-4" />Checks run this week</p>
          <Badge variant="success">+8.2%</Badge>
        </div>
        <p className="mt-2 font-display text-4xl tabular-nums">48,210</p>
        <Sparkline values={[31, 34, 33, 38, 41, 39, 44, 48]} area showLast width={220} className="mt-4" />
      </Card>
      <Card className="p-6">
        <div className="flex items-center gap-3">
          <Avatar fallback="MR" size="lg" status="online" />
          <div>
            <p className="font-medium">Maya Ruiz</p>
            <p className="text-sm text-muted">On call until 18:00 UTC</p>
          </div>
        </div>
        <ul className="mt-4 grid gap-2 text-sm text-ink-2">
          <li className="flex items-center gap-2"><BriefcaseIcon className="size-4 text-muted" />Platform team</li>
          <li className="flex items-center gap-2"><MapPinIcon className="size-4 text-muted" />Lisbon, 14:32 local</li>
          <li className="flex items-center gap-2"><ClockIcon className="size-4 text-muted" />Answers pages in 4 min</li>
        </ul>
        <Button variant="outline" className="mt-5 w-full">Page Maya</Button>
      </Card>
      <Card className="p-6">
        <span className="flex size-10 items-center justify-center rounded-tile bg-accent-wash text-accent-wash-ink">
          <ActivityIcon className="size-5" />
        </span>
        <p className="mt-4 font-medium">Checks every 30 seconds</p>
        <p className="mt-1 text-sm text-ink-2">From six regions, so one slow network doesn't page anyone.</p>
        <p className="mt-3 flex items-center gap-2 text-sm text-muted"><ThumbsUpIcon className="size-4" />No false alarms last month</p>
        <Button variant="link" className="mt-4">How checks work</Button>
      </Card>
      <Card className="p-6">
        <p className="font-medium">Notifications</p>
        <div className="mt-4 grid gap-4">
          <Field label={<span className="flex items-center gap-2"><MailIcon className="size-4 text-muted" />Email alerts</span>} className="flex-row items-center justify-between">
            <Switch defaultChecked />
          </Field>
          <Field label={<span className="flex items-center gap-2"><MessageIcon className="size-4 text-muted" />SMS for outages</span>} className="flex-row items-center justify-between">
            <Switch />
          </Field>
        </div>
        <Button className="mt-6 w-full">Save changes</Button>
      </Card>
    </>
  );
}
