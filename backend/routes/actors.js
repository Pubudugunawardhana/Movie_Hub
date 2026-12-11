const express = require('express');
const actorController = require('../controllers/actorController');
const { protect, admin } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.get('/', actorController.getActors);
router.get('/:id/photo', actorController.getActorPhoto);
router.post('/', protect, admin, upload.single('photo'), actorController.createActor);
router.put('/:id', protect, admin, upload.single('photo'), actorController.updateActor);
router.delete('/:id', protect, admin, actorController.deleteActor);

module.exports = router;
