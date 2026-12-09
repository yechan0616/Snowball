'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { DeleteAccountSection, NameField, accountMessages as m } from 'features/account'
import { useDeleteAccount, useRequireSession, useSignOut, useUpdateName } from 'features/auth'
import { Button } from 'shared/ui/Button/button.index'
import { AuthCard } from 'shared/ui/AuthCard/auth-card.index'
import { Field } from 'shared/ui/Field/field.index'
import { StatusMessage } from 'shared/ui/StatusMessage/status-message.index'
import { TextInput } from 'shared/ui/TextInput/text-input.index'
import { messages } from 'shared/lib/messages'

export function AccountScreen() {
  const router = useRouter()
  const [isLeaving, setIsLeaving] = useState(false)
  const session = useRequireSession({ isLeaving })
  const updateName = useUpdateName()
  const signOut = useSignOut()
  const deleteAccount = useDeleteAccount()
  const [status, setStatus] = useState<string | null>(null)

  const leave = () => {
    setIsLeaving(true)
    router.push('/')
  }

  if (session.status !== 'signedIn') return <StatusMessage message={messages.loading} />

  return (
    <AuthCard title={m.title}>
      <NameField
        key={session.user.id}
        name={session.user.name}
        isSaving={updateName.isPending}
        status={status}
        onSave={(name) =>
          updateName.mutate(name, {
            onSuccess: () => setStatus(m.saved),
            onError: () => setStatus(messages.error),
          })
        }
      />
      <Field id='email' label={m.email}>
        <TextInput id='email' value={session.user.email ?? m.noEmail} readOnly />
      </Field>
      <Button
        onClick={() => {
          setIsLeaving(true)
          signOut.mutate(undefined, { onSettled: leave })
        }}
      >
        {m.signOut}
      </Button>
      <DeleteAccountSection
        isDeleting={deleteAccount.isPending}
        onConfirm={() => {
          setIsLeaving(true)
          deleteAccount.mutate(undefined, { onSuccess: leave, onError: () => setIsLeaving(false) })
        }}
      />
    </AuthCard>
  )
}
