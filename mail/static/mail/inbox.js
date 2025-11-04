document.addEventListener('DOMContentLoaded', function() {

  // Buttons
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);

  // Attach submit listener ONCE
  document.querySelector('#compose-form').addEventListener('submit', send_email);

  // Default
  load_mailbox('inbox');

  // --- FUNCTIONS ---
  function compose_email() {
    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'block';
    document.querySelector('#compose-recipients').value = '';
    document.querySelector('#compose-subject').value = '';
    document.querySelector('#compose-body').value = '';
  }

  function send_email(event) {
    event.preventDefault();

    const recipients = document.querySelector('#compose-recipients').value;
    const subject = document.querySelector('#compose-subject').value;
    const body = document.querySelector('#compose-body').value;

    fetch('/emails', {
      method: 'POST',
      body: JSON.stringify({ recipients, subject, body })
    })
      .then(response => response.json())
      .then(result => {
        console.log(result);
        load_mailbox('sent');
      });
  }

  function load_mailbox(mailbox) {
    document.querySelector('#emails-view').style.display = 'block';
    document.querySelector('#compose-view').style.display = 'none';
    document.querySelector('#emails-view').innerHTML = `
      <h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>
    `;

    fetch(`/emails/${mailbox}`)
      .then(response => response.json())
      .then(emails => {
        const container = document.querySelector('#emails-view');
        for (let email of emails) {
          const div = document.createElement('div');
          div.className = 'inbox';
          div.dataset.id = email.id;
          div.innerHTML = `
            <h3>${email.subject} - ${email.sender}</h3>
            <h6>${email.timestamp}</h6>
          `;
          div.style.backgroundColor = email.read ? '#80808026' : 'white';
          container.appendChild(div);
        }
      });
  }

  // When clicking an email
  document.querySelector('#emails-view').addEventListener('click', event => {
    const emailDiv = event.target.closest('.inbox');
    if (emailDiv) {
      // Pass current mailbox as argument
      const currentMailbox = document.querySelector('#emails-view h3').textContent.toLowerCase();
      load_emailView(emailDiv.dataset.id, currentMailbox);
    }
  });

  function load_emailView(emailID, mailbox) {
    document.querySelector('#emails-view').style.display = 'block';
    document.querySelector('#compose-view').style.display = 'none';

    fetch(`/emails/${emailID}`)
      .then(response => response.json())
      .then(email => {
        const container = document.querySelector('#emails-view');
        container.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'emailView';
        div.innerHTML = `
          <h4>Subject: <span>${email.subject}</span></h4>
          <h4>From: ${email.sender}</h4>
          <h4>To: ${email.recipients}</h4>
          <h4>At: ${email.timestamp}</h4>
          <hr>
          <div class='email-body'><p>${email.body}</p></div>
        `;
        container.appendChild(div);

        if (mailbox !== 'sent') {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'btn btn-sm btn-outline-primary';
          button.textContent = email.archived ? 'Unarchive' : 'Archive';

          const reply = document.createElement('button');
          reply.type = 'button';
          reply.className = 'btn btn-sm btn-outline-primary';
          reply.textContent = 'Reply';

          reply.addEventListener('click', () => {
            replyEmail(email);
          });

          button.addEventListener('click', () => {
            fetch(`/emails/${emailID}`, {
              method: 'PUT',
              body: JSON.stringify({ archived: !email.archived })
            }).then(() => load_mailbox('inbox'));
          });

          div.appendChild(button);
          div.appendChild(reply);
        }

        // Mark as read
        fetch(`/emails/${emailID}`, {
          method: 'PUT',
          body: JSON.stringify({ read: true })
        });
      });
  }

  function replyEmail(email) {
    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'block';

    document.querySelector('#compose-recipients').value = email.sender;
    document.querySelector('#compose-subject').value =
      email.subject.startsWith('Re:') ? email.subject : `Re: ${email.subject}`;
    document.querySelector('#compose-body').value = `

On ${email.timestamp}, ${email.sender} wrote:

${email.body}`;
  }

});
