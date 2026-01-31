extends Node
# StoryManager.gd - Autoload this as 'StoryManager' in Godot Project Settings

var data = {}
var current_scene_index = 0
var current_dialogue = null

func load_story(path: String) -> bool:
	if not FileAccess.file_exists(path):
		printerr("StoryManager: Path not found ", path)
		return false
	var file = FileAccess.open(path, FileAccess.READ)
	var json = JSON.new()
	if json.parse(file.get_as_text()) == OK:
		data = json.data
		current_scene_index = 0
		if data.has("dialogue"):
			current_dialogue = data["dialogue"]
		return true
	return false

func get_next_scene_data():
	var assets = data.get("assets", []).filter(func(a): return a.get("type") == "image")
	if current_scene_index < assets.size():
		var scene = assets[current_scene_index]
		current_scene_index += 1
		return scene
	return null

func reset_dialogue():
	if data.has("dialogue"):
		current_dialogue = data["dialogue"]
	return current_dialogue
