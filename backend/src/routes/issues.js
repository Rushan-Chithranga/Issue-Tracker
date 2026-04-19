const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getIssues, getIssue, createIssue, updateIssue, deleteIssue, addComment, exportIssues, getUsers
} = require('../controllers/issueController');

router.use(authenticate);

router.get('/export', exportIssues);
router.get('/users', getUsers);
router.get('/', getIssues);
router.get('/:id', getIssue);
router.post('/', createIssue);
router.put('/:id', updateIssue);
router.delete('/:id', deleteIssue);
router.post('/:id/comments', addComment);

module.exports = router;
