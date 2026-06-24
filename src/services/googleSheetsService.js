const SPREADSHEET_ID = process.env.REACT_APP_SPREADSHEET_ID;
const CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;
const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';
const SHEET_NAME = 'Todos';

let tokenClient = null;
let currentUser = null;
let resolveToken = null;

// ── Auth ────────────────────────────────────────────────────

export const initGoogleAuth = () => {
  return new Promise((resolve, reject) => {
    const initGapi = () => {
      window.gapi.load('client', async () => {
        try {
          await window.gapi.client.init({
            discoveryDocs: ['https://sheets.googleapis.com/$discovery/rest?version=v4']
          });
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    };

    if (window.gapi) {
      initGapi();
    } else {
      reject(new Error('gapi not loaded'));
    }
  });
};

const getTokenClient = () => {
  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: (response) => {
        if (response.error) {
          if (resolveToken) resolveToken({ error: response.error });
          return;
        }
        window.gapi.client.setToken(response);
        if (resolveToken) resolveToken({ token: response });
      }
    });
  }
  return tokenClient;
};

export const signIn = () => {
  return new Promise((resolve, reject) => {
    resolveToken = ({ token, error }) => {
      resolveToken = null;
      if (error) return reject(new Error(error));

      // Fetch user info
      fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${token.access_token}` }
      })
        .then(r => r.json())
        .then(info => {
          currentUser = {
            name: info.name,
            email: info.email,
            imageUrl: info.picture
          };
          resolve(currentUser);
        })
        .catch(reject);
    };
    getTokenClient().requestAccessToken({ prompt: 'consent' });
  });
};

export const signOut = () => {
  const token = window.gapi.client.getToken();
  if (token) {
    window.google.accounts.oauth2.revoke(token.access_token);
    window.gapi.client.setToken(null);
  }
  currentUser = null;
  tokenClient = null;
};

export const isSignedIn = () => {
  return !!window.gapi?.client?.getToken();
};

export const getCurrentUser = () => currentUser;

// ── Sheet Helpers ─────────────────────────────────────────────
const ROW_OFFSET = 2;

const rowToTodo = (row, index) => ({
  id:        row[0] || `todo_${index}`,
  title:     row[1] || '',
  priority:  row[2] || 'Medium',
  dueDate:   row[3] || '',
  status:    row[4] || 'Pending',
  category:  row[5] || 'General',
  notes:     row[6] || '',
  createdAt: row[7] || new Date().toISOString(),
  rowIndex:  index + ROW_OFFSET
});

const todoToRow = (todo) => [
  todo.id, todo.title, todo.priority, todo.dueDate,
  todo.status, todo.category, todo.notes, todo.createdAt
];

// ── CRUD ─────────────────────────────────────────────────────

export const fetchTodos = async () => {
  const response = await window.gapi.client.sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!A2:H`
  });
  const rows = response.result.values || [];
  return rows.filter(row => row[0] && row[1]).map((row, i) => rowToTodo(row, i));
};

export const addTodo = async (todo) => {
  const newTodo = {
    ...todo,
    id: `todo_${Date.now()}`,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };
  await window.gapi.client.sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!A:H`,
    valueInputOption: 'USER_ENTERED',
    resource: { values: [todoToRow(newTodo)] }
  });
  return newTodo;
};

export const updateTodo = async (todo) => {
  await window.gapi.client.sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!A${todo.rowIndex}:H${todo.rowIndex}`,
    valueInputOption: 'USER_ENTERED',
    resource: { values: [todoToRow(todo)] }
  });
  return todo;
};

export const deleteTodo = async (todo) => {
  await window.gapi.client.sheets.spreadsheets.values.clear({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!A${todo.rowIndex}:H${todo.rowIndex}`
  });
};

export const toggleTodoStatus = async (todo) => {
  const updated = { ...todo, status: todo.status === 'Done' ? 'Pending' : 'Done' };
  return await updateTodo(updated);
};

export const initSheet = async () => {
  try {
    const response = await window.gapi.client.sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A1:H1`
    });
    if (!response.result.values || response.result.values.length === 0) {
      await window.gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `${SHEET_NAME}!A1:H1`,
        valueInputOption: 'RAW',
        resource: {
          values: [['ID', 'Title', 'Priority', 'DueDate', 'Status', 'Category', 'Notes', 'CreatedAt']]
        }
      });
    }
  } catch (e) {
    console.warn('Sheet init warning:', e);
  }
};
