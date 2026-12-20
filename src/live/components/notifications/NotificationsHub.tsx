import { Tabs, TabsList, TabsTrigger, TabsContent } from "@live/components/ui/tabs";
import NotificationCenter from "./NotificationCenter";
import NotificationPreferencesPanel from "./NotificationPreferencesPanel";

export default function NotificationsHub() {
  return (
    <Tabs defaultValue="inbox" className="space-y-4">
      <TabsList>
        <TabsTrigger value="inbox">Inbox</TabsTrigger>
        <TabsTrigger value="preferences">Channels & preferences</TabsTrigger>
      </TabsList>
      <TabsContent value="inbox"><NotificationCenter /></TabsContent>
      <TabsContent value="preferences"><NotificationPreferencesPanel /></TabsContent>
    </Tabs>
  );
}
