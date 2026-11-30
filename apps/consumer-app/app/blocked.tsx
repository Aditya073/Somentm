import { ScreenMessage } from '../components/ScreenMessage';
import { roleConflictMessage } from '../lib/errors';
import { Guard } from '../lib/gate';
import { useSignOut } from '../lib/signout';

export default function Blocked() {
  const signOut = useSignOut();
  return (
    <Guard expect="role_conflict">
      <ScreenMessage title="Use a different account" body={roleConflictMessage} actionLabel="Sign out" onAction={signOut} />
    </Guard>
  );
}