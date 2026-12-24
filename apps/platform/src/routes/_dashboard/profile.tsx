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
} from "@repo/ui";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PasswordInput } from "../../components/password-input";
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

function StatusBanner({ status }: { status: { type: "success" | "error"; message: string } }) {
  const isError = status.type === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={
        isError
          ? "border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm"
          : "border-border bg-muted/60 text-foreground flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm"
      }
    >
      {isError ? (
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
      )}
      <span>{status.message}</span>
    </div>
  );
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

  const trimmedName = name.trim();
  const hasProfileChanges = trimmedName !== (user.name ?? "");
  const passwordsMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;
  const canSubmitPassword =
    !passwordSaving &&
    currentPassword.length > 0 &&
    newPassword.length >= 8 &&
    confirmPassword.length > 0 &&
    !passwordsMismatch;

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    if (!trimmedName) {
      setProfileStatus({ type: "error", message: "Name cannot be empty." });
      return;
    }

    setProfileSaving(true);
    setProfileStatus(null);
    const { error } = await authClient.updateUser({ name: trimmedName });
    setProfileSaving(false);

    if (error) {
      setProfileStatus({ type: "error", message: error.message ?? "Failed to update profile." });
      return;
    }

    setName(trimmedName);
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
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-muted-foreground text-sm">
          Manage your personal information and account security.
        </p>
      </div>

      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center gap-4">
            <Avatar size="lg">
              <AvatarFallback>{getInitials(user.name, user.email)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 space-y-0.5">
              <CardTitle className="truncate">{user.name}</CardTitle>
              <CardDescription className="truncate">{user.email}</CardDescription>
            </div>
            <Badge
              variant={user.emailVerified ? "secondary" : "outline"}
              className="ml-auto shrink-0"
            >
              {user.emailVerified ? "Verified" : "Unverified"}
            </Badge>
          </div>
        </CardHeader>
        <form onSubmit={handleProfileSubmit} className="flex flex-col gap-6">
          <CardContent className="space-y-4">
            {profileStatus && <StatusBanner status={profileStatus} />}
            <div className="space-y-2">
              <Label htmlFor="profile-name">Name</Label>
              <Input
                id="profile-name"
                name="name"
                autoComplete="name"
                required
                disabled={profileSaving}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (profileStatus) setProfileStatus(null);
                }}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email</Label>
              <Input id="profile-email" type="email" value={user.email} disabled />
              <p className="text-muted-foreground text-xs">
                Your email address is used to sign in and cannot be changed here.
              </p>
            </div>
          </CardContent>
          <CardFooter className="justify-between gap-2">
            <p className="text-muted-foreground text-xs">
              {hasProfileChanges ? "You have unsaved changes." : "Your profile is up to date."}
            </p>
            <div className="flex items-center gap-2">
              {hasProfileChanges && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={profileSaving}
                  onClick={() => {
                    setName(user.name ?? "");
                    setProfileStatus(null);
                  }}
                >
                  Reset
                </Button>
              )}
              <Button
                type="submit"
                size="sm"
                disabled={profileSaving || !hasProfileChanges || !trimmedName}
              >
                {profileSaving && <Loader2 className="animate-spin" />}
                {profileSaving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Change password</CardTitle>
          <CardDescription>Update the password used to sign in to your account.</CardDescription>
        </CardHeader>
        <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-6">
          <CardContent className="space-y-4">
            {passwordStatus && <StatusBanner status={passwordStatus} />}
            <div className="space-y-2">
              <Label htmlFor="current-password">Current password</Label>
              <PasswordInput
                id="current-password"
                name="current-password"
                autoComplete="current-password"
                enterKeyHint="next"
                required
                disabled={passwordSaving}
                placeholder="Enter your current password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (passwordStatus) setPasswordStatus(null);
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <PasswordInput
                id="new-password"
                name="new-password"
                autoComplete="new-password"
                enterKeyHint="next"
                required
                minLength={8}
                disabled={passwordSaving}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (passwordStatus) setPasswordStatus(null);
                }}
                placeholder="At least 8 characters"
              />
              <p className="text-muted-foreground text-xs">Must be at least 8 characters.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <PasswordInput
                id="confirm-password"
                name="confirm-password"
                autoComplete="new-password"
                enterKeyHint="done"
                required
                minLength={8}
                disabled={passwordSaving}
                aria-invalid={passwordsMismatch || undefined}
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (passwordStatus) setPasswordStatus(null);
                }}
              />
              {passwordsMismatch && (
                <p className="text-destructive text-xs">Passwords do not match.</p>
              )}
            </div>
          </CardContent>
          <CardFooter className="justify-between gap-2">
            <p className="text-muted-foreground text-xs">Use a strong, unique password.</p>
            <Button type="submit" size="sm" disabled={!canSubmitPassword}>
              {passwordSaving && <Loader2 className="animate-spin" />}
              {passwordSaving ? "Updating..." : "Update password"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
