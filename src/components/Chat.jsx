import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { socket } from '../socket';
import { incrementMessages } from '../features/userSlice';
import { formatHeure } from '../data/constants';
import Icon from './Icon';

// Message neutre affiché au centre du chat (arrivée / départ), comme dans le TP5
const messageSysteme = (texte) => ({
  id: `sys-${Date.now()}-${Math.random()}`,
  system: true,
  text: texte,
  at: new Date().toISOString(),
});

// Chat live d'un spot (une room Socket.io par spot)
export default function Chat({ spotId, pseudo, connecte, enLigne }) {
  const dispatch = useDispatch();
  const [messages, setMessages] = useState([]);
  const [texte, setTexte] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const typingTimeoutRef = useRef(null);
  const finRef = useRef(null);

  // Rejoint la room du spot et écoute les événements du serveur
  useEffect(() => {
    if (!connecte || !pseudo) return undefined;

    const handleHistory = (historique) => setMessages(historique);
    const handleReceiveMessage = (message) => setMessages((prev) => [...prev, message]);
    const handleUserJoined = (nom) => setMessages((prev) => [...prev, messageSysteme(`${nom} a rejoint le spot`)]);
    const handleUserLeft = (nom) => setMessages((prev) => [...prev, messageSysteme(`${nom} a quitté le spot`)]);
    const handleUserTyping = ({ username }) => {
      setTypingUsers((prev) => (prev.includes(username) ? prev : [...prev, username]));
    };
    const handleUserStopTyping = ({ username }) => {
      setTypingUsers((prev) => prev.filter((nom) => nom !== username));
    };

    socket.on('message_history', handleHistory);
    socket.on('receive_message', handleReceiveMessage);
    socket.on('user_joined', handleUserJoined);
    socket.on('user_left', handleUserLeft);
    socket.on('user_typing', handleUserTyping);
    socket.on('user_stop_typing', handleUserStopTyping);
    socket.emit('join_room', { spotId, pseudo });

    // Nettoyage au démontage : on quitte la room et on retire les écouteurs
    return () => {
      clearTimeout(typingTimeoutRef.current);
      socket.emit('stop_typing', { spotId, username: pseudo });
      socket.emit('leave_room', { spotId });
      socket.off('message_history', handleHistory);
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_joined', handleUserJoined);
      socket.off('user_left', handleUserLeft);
      socket.off('user_typing', handleUserTyping);
      socket.off('user_stop_typing', handleUserStopTyping);
      setTypingUsers([]);
    };
  }, [spotId, pseudo, connecte]);

  // Défile jusqu'au dernier message
  useEffect(() => {
    finRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, typingUsers]);

  // Saisie : on prévient les autres, puis stop_typing après 1,5 s sans frappe
  const handleInputChange = (e) => {
    setTexte(e.target.value);
    if (!connecte) return;

    socket.emit('typing', { spotId, username: pseudo });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { spotId, username: pseudo });
    }, 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!texte.trim() || !connecte) return;
    socket.emit('send_message', { spotId, pseudo, text: texte.trim() });
    dispatch(incrementMessages());
    setTexte('');

    clearTimeout(typingTimeoutRef.current);
    socket.emit('stop_typing', { spotId, username: pseudo });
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

      {typingUsers.length > 0 && (
        <p className="chat-typing">
          {typingUsers.length === 1
            ? `${typingUsers[0]} est en train d'écrire...`
            : `${typingUsers.join(', ')} sont en train d'écrire...`}
        </p>
      )}

      <form className="chat-form" onSubmit={handleSubmit}>
        <div className="field">
          <input
            id="chat-message"
            type="text"
            value={texte}
            onChange={handleInputChange}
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
