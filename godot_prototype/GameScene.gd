extends Node2D

# GameScene.gd - Main Narrative Prototype controller

@onready var bg_texture = $Background
@onready var dialogue_ui = $CanvasLayer/DialogueUI
@onready var audio_player = $AudioStreamPlayer

func _ready():
	# Load the JSON exported from StoryForge AI
	# Replace 'res://story.json' with your actual exported file path
	if StoryManager.load_story_json("res://story.json"):
		update_game_state()

func update_game_state():
	var scene = StoryManager.get_current_scene()
	if scene:
		print("Updating scene: ", scene.get("caption", "Default Scene"))
		AssetLoader.load_image_from_url(scene.get("url", ""), bg_texture)
	
	var dialogue = StoryManager.current_dialogue
	if dialogue:
		dialogue_ui.display_dialogue(dialogue)
		if dialogue.has("audio_url"):
			AssetLoader.load_audio_from_url(dialogue["audio_url"], audio_player)

func _on_dialogue_ui_choice_selected(response_text):
	# In this prototype, a choice can either trigger a reaction 
	# or move to the next world scene
	print("Player chose: ", response_text)
	
	# Transition logic: Move to next visual scene after a choice
	StoryManager.next_scene()
	
	# Update the dialogue to show the character's reaction text
	if StoryManager.current_dialogue:
		StoryManager.current_dialogue["text"] = response_text
		# Disable choices after final response for prototype simplicity
		StoryManager.current_dialogue["choices"] = [] 
		
	update_game_state()
