import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { sendChatQuery } from './services/api'
import { useChatStore } from './store/chatStore'
import GlobalLayout from './components/GlobalLayout'
import FeaturesPage from './components/FeaturesPage'
import FloatingChatButton from './components/FloatingChatButton'
import ChatWidget from './components/ChatWidget'
import RightPanelRenderer from './components/RightPanelRenderer'
import './App.css'
import './styles/professional.css'

export default function App() {
  const { i18n, t } = useTranslation()
  const messages = useChatStore((s) => s.messages)
  const rightPanel = useChatStore((s) => s.rightPanel)
  const addMessage = useChatStore((s) => s.addMessage)
  const hydrateFromResponse = useChatStore((s) => s.hydrateFromResponse)
  const setSending = useChatStore((s) => s.setSending)
  const setError = useChatStore((s) => s.setError)
  const sending = useChatStore((s) => s.status.sending)
  const setRightPanel = useChatStore((s) => s.setRightPanel)
  const fetchClientsPage = useChatStore((s) => s.fetchClientsPage)
  const translateAllMessages = useChatStore((s) => s.translateAllMessages)

  const [isChatOpen, setIsChatOpen] = useState(false)
  const [ivrMode, setIvrMode] = useState('main')

  // Make chat opening available globally
  useEffect(() => {
    window.openChat = () => setIsChatOpen(true)
    window.__ariaChangeLanguage = (lang) => {
      console.log('[App] window.__ariaChangeLanguage called with:', lang)
      i18n.changeLanguage(lang)
    }
    return () => {
      delete window.openChat
      delete window.__ariaChangeLanguage
    }
  }, [i18n])

  // Seed greeting when chat opens
  // Seed greeting removed to show Landing View initially

  const hasDetails = rightPanel && rightPanel.type && rightPanel.type !== 'empty'
  const isClientList = rightPanel?.type === 'grid' && rightPanel?.payload?.kind === 'clients'

  useEffect(() => {
    if (isClientList) setIvrMode('list')
    if (!hasDetails && ivrMode !== 'main') setIvrMode('main')
  }, [hasDetails, isClientList, ivrMode])

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.__ariaLang = i18n.language
        window.localStorage.setItem('aria_lang', i18n.language)
      }
    } catch (e) {
      void e
    }
    translateAllMessages?.(i18n.language)
  }, [i18n.language, translateAllMessages])

  const setInputText = (v) => {
    try {
      window?.__ariaSetInputText?.(v)
    } catch (e) {
      void e
    }
  }

  const actionItems =
    ivrMode === 'main'
      ? [
        {
          key: 'listClients',
          label: t('actions.listClients'),
          onClick: () => {
            fetchClientsPage(1).catch(() => onSend(t('commands.listClients')))
          },
        },
        {
          key: 'searchClient',
          label: t('actions.getClientByName'),
          onClick: () => {
            setInputText(t('commands.clientByNamePrefix'))
          },
        },
        {
          key: 'searchClientId',
          label: t('actions.getClientById'),
          onClick: () => {
            setInputText(t('commands.clientByIdPrefix'))
          },
        },
        {
          key: 'getAddress',
          label: t('actions.getAddressById'),
          onClick: () => {
            setInputText(t('commands.addressByClientIdPrefix'))
          },
        },
        {
          key: 'getAddressByName',
          label: t('actions.getAddressByName'),
          onClick: () => {
            setInputText(t('commands.addressByClientNamePrefix'))
          },
        },
      ]
      : [
        {
          key: 'back',
          label: t('actions.back'),
          onClick: () => {
            setIvrMode('main')
            setRightPanel({ type: 'empty', payload: null, title: null })
          },
        },
      ]

  // State for language override
  const customLang = useChatStore(state => state.customLang)

  const onSend = useCallback(async (message) => {
    const trimmed = message.trim()
    if (!trimmed) return

    setSending(true)
    // Optimistic update handled by ChatWidget's local state or we can add user message here
    // But ChatWidget manages its own input. we just add to store.
    // actually, ChatWidget calls this. We need to add user message to store?
    // The previous implementation seems to rely on ChatWidget adding it or store adding it?
    // ChatWidget just calls onSend.
    // We should add the user message to the store for display.
    // Wait, checking ChatWidget: it renders from `messages` store.
    // So we MUST add it.
    addMessage('user', trimmed) // We don't have an ID yet, store handles it.

    try {
      const langToSend = customLang || i18n.language || 'en'
      console.log(`[App] Sending query: "${trimmed}" with lang: "${langToSend}"`)
      const resp = await sendChatQuery(trimmed, langToSend)
      hydrateFromResponse(resp)
    } catch (err) {
      console.error(err)
      setError(true)
      // Add error message
      addMessage('assistant', 'Sorry, I encountered an error. Please try again.')
    } finally {
      setSending(false)
    }
  }, [addMessage, hydrateFromResponse, i18n.language, customLang, setError, setSending])

  const onClientPick = useCallback(
    async (client) => {
      if (!client?.PTY_ID) return
      setIvrMode('list')
      setRightPanel({ type: 'form', payload: { client }, title: 'Client Details' })
    },
    [setRightPanel]
  )

  // Main page content - Simple informational page
  const mainContent = (
    <div className="page-wrapper">
      <FeaturesPage />

      {/* Show results panel if there's data and chat is open */}
      {hasDetails && isChatOpen && (
        <div className="results-panel-inline">
          <RightPanelRenderer panel={rightPanel} onClientPick={onClientPick} />
        </div>
      )}
    </div>
  )

  return (
    <>
      <GlobalLayout main={mainContent} mainFullWidth={true} />

      {/* Floating Chat Button - Bottom Right Corner */}
      <FloatingChatButton
        onClick={() => setIsChatOpen(!isChatOpen)}
        isOpen={isChatOpen}
      />

      {/* Chat Widget Popup */}
      <ChatWidget
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onSend={onSend}
        sending={sending}
        actionItems={actionItems}
      />
    </>
  )
}
