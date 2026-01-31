extends Control
# DialogueUI.gd - Logic for Text, Branching, and Audio

@onready var name_lbl = $Box/Name
@onready var text_lbl = $Box/Text
@onready var buttons = $Choices
@onready var player = $Audio

signal next_scene_requested

func start_dialogue(d: Dictionary):
	name_lbl.text = d.get("character", "Narrator")
	text_lbl.text = d.get("text", "")
	for b in buttons.get_children(): b.queue_free()
	
	for choice in d.get("choices", []):
		var btn = Button.new()
		btn.text = choice.get("text", "Next")
		btn.pressed.connect(func(): _on_branch(choice.get("response", "")))
		buttons.add_child(btn)
	
	if d.has("audio_url"):
		AssetLoader.load_snd(d["audio_url"], player)

func _on_branch(resp: String):
	text_lbl.text = resp
	for b in buttons.get_children(): b.queue_free()
	var next = Button.new()
	next.text = "Continue Journey"
	next.pressed.connect(func(): emit_signal("next_scene_requested"))
	buttons.add_child(next)
