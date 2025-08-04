window.onload = () => {
  const savedIP = localStorage.getItem('n60DeviceIP');
  if (savedIP) document.getElementById('ip').value = savedIP;
};

function clearSavedIP() {
  localStorage.removeItem('n60DeviceIP');
  document.getElementById('ip').value = '';
  document.getElementById('status').textContent = '✅ Saved IP cleared.';
}

async function loginToDevice() {
  const ip = document.getElementById('ip').value.trim();
  localStorage.setItem('n60DeviceIP', ip);
  const statusBox = document.getElementById('status');
  statusBox.textContent = "Connecting to device...";

  try {
    const loginRes = await fetch(`http://${ip}/api/systemctrl/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'App': JSON.stringify({ language: "en" })
      },
      body: JSON.stringify({ username: "R2R", password: "Right2roam" })
    });
    const loginData = await loginRes.json();
    if (!loginData.data || !loginData.data.token) throw new Error("Login failed");

    const { token, alias } = loginData.data;
    const cookie = `language=en; user=R2R; alias=${alias}; token=${token}`;
    const sysinfoRes = await fetch(`http://${ip}/api/systemctrl/system/getSystemInfo?version=true&cpu=true&memory=true&disk=true&persisTime=true`, {
      headers: { 'Cookie': cookie }
    });
    const sysinfo = await sysinfoRes.json();
    statusBox.textContent = `✅ System Info:\n${JSON.stringify(sysinfo, null, 2)}`;
  } catch (err) {
    statusBox.textContent = `❌ Error: ${err.message}`;
  }
}