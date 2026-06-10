import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RcAdminPlaceholder({ title }: { title: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        This section is part of the admin panel plan. It will be built in the next step.
      </CardContent>
    </Card>
  );
}
