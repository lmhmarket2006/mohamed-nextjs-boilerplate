import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getPermissions } from "@/lib/actions/roles.actions";

export default async function AdminPermissionsPage() {
  const permissions = await getPermissions();
  const grouped = permissions.reduce<Record<string, typeof permissions>>((acc, permission) => {
    acc[permission.resource] ??= [];
    acc[permission.resource].push(permission);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([resource, items]) => (
        <Card key={resource}>
          <CardHeader>
            <CardTitle>{resource}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {items.map((permission) => (
              <Badge key={permission.id} variant="secondary">
                {permission.key}
              </Badge>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
