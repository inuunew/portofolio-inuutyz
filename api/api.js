
module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/javascript');
  res.end(`const TELEGRAM_CONFIG = {
    TOKEN: '9126810215:AAFyELrInQqhSzga75YQOwRaC1KR24Qp3I4',
    CHAT_ID: '7314158034'
  };`);
};