import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { socket } from '../socket';
import { incrementMessages } from '../features/userSlice';
import { formatHeure } from '../data/constants';
import Icon from './Icon';

// Chat live d'un spot (une room Socket.io par spot)
export default function Chat({ spotId, pseudo, connecte, enLigne }) {
  const dispatch = useDispatch();
  const [messages, setMessages] = useState([]);
  const [texte, setTexte] = useState('');
  const finRef = useRef(null);

  // Rejoint la room du spot, écoute l'historique et les nouveaux messages
  useEffect(() => {
    if (!connecte || !pseudo) return undefined;

    const handleHistory = (historique) => setMessages(historique);
    const handleMessage = (message) => setMessages((prev) => [...prev, message]);

    socket.on('chat:history', handleHistory);
    socket.on('chat:message', handleMessage);
    socket.emit('chat:join', { spotId, pseudo });

    return () => {
      socket.emit('chat:leave', { spotId });
      socket.off('chat:history', handleHistory);
      socket.off('chat:message', handleMessage);
    };
  }, [spotId, pseudo, connecte]);

  // Défile jusqu'au dernier message
  useEffect(() => {
    finRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!texte.trim() || !connecte) return;
    socket.emit('chat:message', { spotId, pseudo, text: texte.trim() });
    dispatch(incrementMessages());
    setTexte('');
  };

  return (
    <section className="chat" aria-label="Chat du spot">
      <header className="chat-head">
        <h2>Chat du spot</h2>
        <span className={connecte ? 'reseau en-ligne' : 'reseau'}>
          {connecte ? `${enLigne} en ligne` : 'Hors ligne'}
        </span>
      </header>

      <div className="chat-fil">
        {!connecte && (
          <p className="chat-vide">
            Serveur de chat injoignable. Lance <code>npm run server</code> puis recharge la page.
          </p>
        )}
        {connecte && messages.length === 0 && (
          <p className="chat-vide">Personne n'a encore parlé de ce spot. Lance la conversation.</p>
        )}
        {messages.map((message) =>
          message.system ? (
            <p key={message.id} className="msg-sys">
              {message.text}
            </p>
          ) : (
            <div key={message.id} className={message.pseudo === pseudo ? 'msg msg-moi' : 'msg'}>
              <span className="msg-who">
                <b>{message.pseudo}</b>
                {formatHeure(message.at)}
              </span>
              <span className="msg-text">{message.text}</span>
            </div>
          )
        )}
        <div ref={finRef}></div>
      </div>

      <form className="chat-form" onSubmit={handleSubmit}>
        <div className="field">
          <input
            id="chat-message"
            type="text"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder={connecte ? 'Ecrire un message' : 'Chat hors ligne'}
            disabled={!connecte}
            maxLength={500}
            aria-label="Message"
          />
        </div>
        <button type="submit" className="btn btn-primary btn-icon" disabled={!connecte || !texte.trim()} aria-label="Envoyer">
          <Icon name="send" />
        </button>
      </form>
    </section>
  );
}
