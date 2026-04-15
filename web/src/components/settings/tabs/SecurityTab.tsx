import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Eye, EyeOff, Check, AlertTriangle, Key } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { useI18n } from '@/contexts/I18nContext';

// Password strength calculation (same as SetupScreen)
function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 1) return { score, label: 'Weak', color: 'bg-red-500' };
  if (score <= 2) return { score, label: 'Fair', color: 'bg-orange-500' };
  if (score <= 3) return { score, label: 'Good', color: 'bg-yellow-500' };
  if (score <= 4) return { score, label: 'Strong', color: 'bg-green-500' };
  return { score, label: 'Very Strong', color: 'bg-emerald-500' };
}

export function SecurityTab() {
  const { changePassword } = useAuth();
  const { toast } = useToast();
  const { t } = useI18n();

  // Change password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  const [changeSuccess, setChangeSuccess] = useState(false);

  const strength = getPasswordStrength(newPassword);
  const strengthLabelMap = {
    Weak: t('settings.security.weak'),
    Fair: t('settings.security.fair'),
    Good: t('settings.security.good'),
    Strong: t('settings.security.strong'),
    'Very Strong': t('settings.security.veryStrong'),
  } as const;
  const passwordsMatch = newPassword === confirmPassword;
  const canChange = currentPassword.length > 0 && newPassword.length >= 8 && passwordsMatch;

  const handleChangePassword = async () => {
    if (!canChange || isChanging) return;

    setIsChanging(true);
    const result = await changePassword(currentPassword, newPassword);
    setIsChanging(false);

    if (result.success) {
      setChangeSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast({
        title: t('settings.security.passwordChangedTitle'),
        description: t('settings.security.passwordChangedDescription'),
        duration: 3000,
      });
      setTimeout(() => setChangeSuccess(false), 3000);
    } else {
      toast({
        title: t('settings.security.changePasswordFailed'),
        description: result.error || t('settings.security.changePasswordFailedDescription'),
        duration: 5000,
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold mb-1">{t('settings.security.title')}</h3>
        <p className="text-sm text-muted-foreground">{t('settings.security.description')}</p>
      </div>

      {/* Change Password Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Key className="h-5 w-5 text-muted-foreground" />
          <h4 className="font-medium">{t('settings.security.changePassword')}</h4>
        </div>

        <div className="space-y-4 max-w-md">
          <div className="space-y-2">
            <Label htmlFor="current-password">{t('settings.security.currentPassword')}</Label>
            <div className="relative">
              <Input
                id="current-password"
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder={t('settings.security.currentPasswordPlaceholder')}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPasswords(!showPasswords)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-password">{t('settings.security.newPassword')}</Label>
            <Input
              id="new-password"
              type={showPasswords ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={t('settings.security.newPasswordPlaceholder')}
            />
            {newPassword && (
              <div className="space-y-1">
                <div className="flex gap-1 h-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`flex-1 rounded-full transition-colors ${
                        i <= strength.score ? strength.color : 'bg-muted'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('settings.security.strength')}:{' '}
                  <span className="font-medium">
                    {strengthLabelMap[strength.label as keyof typeof strengthLabelMap]}
                  </span>
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-new-password">{t('settings.security.confirmPassword')}</Label>
            <Input
              id="confirm-new-password"
              type={showPasswords ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t('settings.security.confirmPasswordPlaceholder')}
            />
            {confirmPassword && !passwordsMatch && (
              <p className="text-xs text-destructive">
                {t('settings.security.passwordsDoNotMatch')}
              </p>
            )}
          </div>

          <Button
            onClick={handleChangePassword}
            disabled={!canChange || isChanging}
            className="w-full"
          >
            {isChanging ? (
              t('settings.security.changing')
            ) : changeSuccess ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                {t('settings.security.passwordChanged')}
              </>
            ) : (
              t('settings.security.changePassword')
            )}
          </Button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="space-y-4 pt-4 border-t border-destructive/20">
        <div className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="h-5 w-5" />
          <h4 className="font-medium">{t('settings.security.dangerZone')}</h4>
        </div>

        <div className="p-4 border border-destructive/20 rounded-lg bg-destructive/5 space-y-3">
          <div>
            <p className="font-medium text-sm">{t('settings.security.resetSecuritySettings')}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {t('settings.security.resetSecuritySettingsDescription')}{' '}
              <code className="bg-muted px-1 rounded">pnpm run reset-password</code>
            </p>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                {t('settings.security.resetAllSecurity')}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t('settings.security.resetAllSecurityTitle')}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t('settings.security.resetAllSecurityDescription')}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={async () => {
                    // Call the reset endpoint
                    try {
                      const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
                      const res = await fetch(`${base}/api/auth/reset`, { method: 'POST' });
                      if (res.ok) {
                        window.location.reload();
                      } else {
                        toast({
                          title: t('settings.security.resetFailed'),
                          description: t('settings.security.resetFailedDescription'),
                          duration: 5000,
                        });
                      }
                    } catch (err) {
                      console.error('[Security] Auth reset failed:', err);
                      toast({
                        title: t('settings.security.resetFailed'),
                        description: t('settings.security.resetFailedDescription'),
                        duration: 5000,
                      });
                    }
                  }}
                >
                  {t('settings.security.resetEverything')}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>
    </div>
  );
}
