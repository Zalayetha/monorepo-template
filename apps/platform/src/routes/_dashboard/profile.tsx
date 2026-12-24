import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Separator,
} from "@repo/ui";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { authClient } from "../../lib/auth-client";

export const Route = createFileRoute("/_dashboard/profile")({
  component: ProfilePage,
});

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "U";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function ProfilePage() {
  const { user } = Route.useRouteContext();
  const router = useRouter();

  const [name, setName] = useState(user.name ?? "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setProfileStatus({ type: "error", message: "Name cannot be empty." });
      return;
    }

    setProfileSaving(true);
    setProfileStatus(null);
    const { error } = await authClient.updateUser({ name: trimmed });
    setProfileSaving(false);

    if (error) {
      setProfileStatus({ type: "error", message: error.message ?? "Failed to update profile." });
      return;
    }

    setProfileStatus({ type: "success", message: "Profile updated." });
    await router.invalidate();
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPasswordStatus({
        type: "error",
        message: "New password must be at least 8 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: "error", message: "Passwords do not match." });
      return;
    }

    setPasswordSaving(true);
    setPasswordStatus(null);
    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: false,
    });
    setPasswordSaving(false);

    if (error) {
      setPasswordStatus({
        type: "error",
        message: error.message ?? "Failed to change password.",
      });
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordStatus({ type: "success", message: "Password updated." });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-muted-foreground text-sm">Manage your personal account information.</p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar size="lg">
              <AvatarFallback>{getInitials(user.name, user.email)}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </div>
            <Badge variant={user.emailVerified ? "secondary" : "outline"} className="ml-auto">
              {user.emailVerified ? "Verified" : "Unverified"}
            </Badge>
          </div>
        </CardHeader>
        <Separator />
        <form onSubmit={handleProfileSubmit}>
          <CardContent className="space-y-4 pt-4">
            {profileStatus && (
              <p
                className={
                  profileStatus.type === "error"
                    ? "text-destructive text-sm"
                    : "text-muted-foreground text-sm"
                }
              >
                {profileStatus.message}
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="profile-name">Name</Label>
              <Input
                id="profile-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email</Label>
              <Input id="profile-email" type="email" value={user.email} disabled />
            </div>
          </CardContent>
          <CardFooter className="justify-end pt-4">
            <Button type="submit" size="sm" disabled={profileSaving || name.trim() === user.name}>
              {profileSaving ? "Saving..." : "Save changes"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>Update the password used to sign in to your account.</CardDescription>
        </CardHeader>
        <Separator />
        <form onSubmit={handlePasswordSubmit}>
          <CardContent className="space-y-4 pt-4">
            {passwordStatus && (
              <p
                className={
                  passwordStatus.type === "error"
                    ? "text-destructive text-sm"
                    : "text-muted-foreground text-sm"
                }
              >
                {passwordStatus.message}
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <Input
                id="confirm-password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="justify-end pt-4">
            <Button type="submit" size="sm" disabled={passwordSaving}>
              {passwordSaving ? "Updating..." : "Update password"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
