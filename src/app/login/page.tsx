'use client'

import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { supabase } from '@/lib/supabase'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import { DollarSign, AlertCircle, CheckCircle, Mail } from 'lucide-react'

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    // Verificar se há erro na URL (vindo do callback)
    const urlError = searchParams.get('error')
    if (urlError) {
      setError(decodeURIComponent(urlError))
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      // Limpar mensagens ao trocar de aba
      setError(null)
      setSuccess(null)

      if (event === 'SIGNED_IN' && session) {
        router.push('/')
      }

      if (event === 'SIGNED_UP') {
        setSuccess('Conta criada com sucesso! Verifique seu email para confirmar sua conta.')
      }

      if (event === 'PASSWORD_RECOVERY') {
        setSuccess('Email de recuperação enviado! Verifique sua caixa de entrada.')
      }

      if (event === 'USER_UPDATED') {
        setSuccess('Senha atualizada com sucesso!')
      }
    })

    return () => subscription.unsubscribe()
  }, [router, searchParams])

  // Interceptar erros de login
  useEffect(() => {
    const handleAuthError = async () => {
      try {
        const { error: sessionError } = await supabase.auth.getSession()
        if (sessionError) {
          if (sessionError.message.includes('Invalid login credentials')) {
            setError('Email ou senha incorretos. Tente novamente.')
          } else if (sessionError.message.includes('Email not confirmed')) {
            setError('Email não confirmado. Verifique sua caixa de entrada.')
          } else {
            setError(sessionError.message)
          }
        }
      } catch (err) {
        // Ignorar erros silenciosos
      }
    }

    handleAuthError()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Logo e Título */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                <DollarSign className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
              MoneyWise
            </h1>
            <p className="text-gray-600">
              Gerencie suas finanças de forma inteligente
            </p>
          </div>

          {/* Mensagens de Erro */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-red-800 font-medium">Erro ao autenticar</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Mensagens de Sucesso */}
          {success && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-emerald-800 font-medium">Sucesso!</p>
                <p className="text-sm text-emerald-700 mt-1">{success}</p>
              </div>
            </div>
          )}

          {/* Aviso sobre confirmação de email */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
            <Mail className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-blue-800 font-medium">Importante</p>
              <p className="text-sm text-blue-700 mt-1">
                Ao criar uma conta, você receberá um email de confirmação. Verifique sua caixa de entrada e pasta de spam.
              </p>
            </div>
          </div>

          {/* Componente de Autenticação do Supabase */}
          <Auth
            supabaseClient={supabase}
            appearance={{
              theme: ThemeSupa,
              variables: {
                default: {
                  colors: {
                    brand: '#10b981',
                    brandAccent: '#059669',
                  },
                },
              },
            }}
            localization={{
              variables: {
                sign_in: {
                  email_label: 'Email',
                  password_label: 'Senha',
                  email_input_placeholder: 'seu@email.com',
                  password_input_placeholder: 'Sua senha',
                  button_label: 'Entrar',
                  loading_button_label: 'Entrando...',
                  social_provider_text: 'Entrar com {{provider}}',
                  link_text: 'Já tem uma conta? Entre',
                },
                sign_up: {
                  email_label: 'Email',
                  password_label: 'Senha',
                  email_input_placeholder: 'seu@email.com',
                  password_input_placeholder: 'Sua senha',
                  button_label: 'Criar conta',
                  loading_button_label: 'Criando conta...',
                  social_provider_text: 'Cadastrar com {{provider}}',
                  link_text: 'Não tem uma conta? Cadastre-se',
                },
                forgotten_password: {
                  email_label: 'Email',
                  password_label: 'Senha',
                  email_input_placeholder: 'seu@email.com',
                  button_label: 'Enviar instruções',
                  loading_button_label: 'Enviando...',
                  link_text: 'Esqueceu sua senha?',
                },
              },
            }}
            providers={[]}
            redirectTo={`${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback`}
            onlyThirdPartyProviders={false}
            magicLink={false}
            view="sign_in"
          />
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-600 mt-6">
          Seus dados estão seguros e protegidos
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
            <DollarSign className="h-10 w-10 text-white" />
          </div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  )
}
