import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

/**
 * Project components for Godot
 */
const GET_PROJECT_FILES = (storyData) => {
	return {
		'project.godot': `config_version=5
[application]
config/name="StoryForge Prototype"
run/main_scene="res://Scenes/GameScene.tscn"
config/features=PackedStringArray("4.x", "Forward Plus")
[autoload]
StoryManager="*res://Scripts/StoryManager.gd"
[display]
window/size/viewport_width=1152
window/size/viewport_height=648
window/stretch/mode="canvas_items"
[rendering]
renderer/rendering_method="gl_compatibility"
renderer/rendering_method.mobile="gl_compatibility"
`,
		'export_presets.cfg': `[preset.0]
name="Web"
platform="Web"
runnable=true
custom_features=""
export_filter="all_resources"
include_filter=""
exclude_filter=""
export_path="../build/index.html"
encryption_user_pass=""
encryption_include_filters=""
encryption_exclude_filters=""
encryption_skip_indexed_files=false
[preset.0.options]
custom_template/debug=""
custom_template/release=""
variant/extensions_support=false
vram_texture_compression/for_desktop=true
vram_texture_compression/for_mobile=false
html/export_icon=true
html/custom_html_shell=""
html/canvas_resize_policy=2
html/focus_canvas_on_start=true
html/experimental_virtual_keyboard=false
progressive_web_app/enabled=false
progressive_web_app/offline_cache=true
progressive_web_app/display=1
progressive_web_app/orientation=0
progressive_web_app/icon_144x144=""
progressive_web_app/icon_180x180=""
progressive_web_app/icon_512x512=""
progressive_web_app/background_color=Color(0, 0, 0, 1)
`,
		'Scripts/StoryManager.gd': `extends Node
var data = {}
var current_scene_index = 0
var current_dialogue = null
func _ready():
	load_story_data("res://story.json")
func load_story_data(path: String) -> bool:
	if not FileAccess.file_exists(path): return false
	var file = FileAccess.open(path, FileAccess.READ)
	var json = JSON.new()
	if json.parse(file.get_as_text()) == OK:
		data = json.data
		current_scene_index = 0
		if data.has("dialogue"): current_dialogue = data["dialogue"]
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
	if data.has("dialogue"): current_dialogue = data["dialogue"]
	return current_dialogue
`,
		'Scripts/AssetLoader.gd': `extends Node
class_name AssetLoader
static func load_img(url: String, node: TextureRect):
	if url.is_empty(): return
	var http = HTTPRequest.new()
	node.add_child(http)
	http.request(url)
	var res = await http.request_completed
	if res[1] == 200:
		var img = Image.new()
		if img.load_jpg_from_buffer(res[3]) == OK or img.load_png_from_buffer(res[3]) == OK:
			node.texture = ImageTexture.create_from_image(img)
	http.queue_free()
static func load_snd(url: String, node: AudioStreamPlayer):
	if url.is_empty(): return
	var http = HTTPRequest.new()
	node.add_child(http)
	http.request(url)
	var res = await http.request_completed
	if res[1] == 200:
		var stream = AudioStreamMP3.new()
		stream.data = res[3]
		node.stream = stream
		node.play()
	http.queue_free()
`,
		'Scripts/DialogueUI.gd': `extends Control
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
		btn.text = choice.text
		btn.pressed.connect(func(): _on_branch(choice.get("response", "")))
		buttons.add_child(btn)
	if d.has("audio_url"): AssetLoader.load_snd(d["audio_url"], player)
func _on_branch(resp: String):
	text_lbl.text = resp
	for b in buttons.get_children(): b.queue_free()
	var next = Button.new()
	next.text = "Continue Journey"
	next.pressed.connect(func(): emit_signal("next_scene_requested"))
	buttons.add_child(next)
`,
		'Scenes/GameScene.tscn': `[gd_scene load_steps=3 format=3 uid="uid://c7x8y9z0w1a2"]
[ext_resource type="Script" path="res://Scripts/DialogueUI.gd" id="1_dui"]
[sub_resource type="GDScript" id="GDScript_main"]
script/source = "extends Node2D
func _ready():
	if StoryManager.load_story_data(\"res://story.json\"):
		load_next_scene()
func load_next_scene():
	var scene = StoryManager.get_next_scene_data()
	if scene:
		AssetLoader.load_img(scene.get(\"url\", \"\"), $Background)
		var d = StoryManager.reset_dialogue()
		if d: $Canvas/DialogueUI.start_dialogue(d)
"
[node name="GameScene" type="Node2D"]
script = SubResource("GDScript_main")
[node name="Background" type="TextureRect" parent="."]
offset_right = 1152.0
offset_bottom = 648.0
expand_mode = 1
stretch_mode = 6
[node name="Canvas" type="CanvasLayer" parent="."]
[node name="DialogueUI" type="Control" parent="Canvas"]
layout_mode = 3
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
grow_horizontal = 2
grow_vertical = 2
script = ExtResource("1_dui")
[node name="Box" type="Panel" parent="Canvas/DialogueUI"]
layout_mode = 1
anchors_preset = 12
anchor_top = 1.0
anchor_right = 1.0
anchor_bottom = 1.0
offset_top = -140.0
grow_horizontal = 2
grow_vertical = 0
[node name="Name" type="Label" parent="Canvas/DialogueUI/Box"]
layout_mode = 0
offset_left = 20.0
offset_top = 10.0
offset_right = 200.0
offset_bottom = 36.0
theme_override_colors/font_color = Color(0.2, 0.7, 1, 1)
[node name="Text" type="Label" parent="Canvas/DialogueUI/Box"]
layout_mode = 1
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
offset_left = 20.0
offset_top = 40.0
offset_right = -20.0
offset_bottom = -10.0
grow_horizontal = 2
grow_vertical = 2
autowrap_mode = 3
[node name="Choices" type="VBoxContainer" parent="Canvas/DialogueUI"]
layout_mode = 1
anchors_preset = 8
anchor_left = 0.5
anchor_top = 0.5
anchor_right = 0.5
anchor_bottom = 0.5
offset_left = -160.0
offset_top = -40.0
offset_right = 160.0
offset_bottom = 40.0
grow_horizontal = 2
grow_vertical = 2
theme_override_constants/separation = 12
[node name="Audio" type="AudioStreamPlayer" parent="Canvas/DialogueUI"]
[connection signal="next_scene_requested" from="Canvas/DialogueUI" to="." method="load_next_scene"]
`,
		'story.json': JSON.stringify(storyData, null, 2)
	};
};

/**
 * Automates the Godot build process
 */
export const automateBuild = async (storyData) => {
	const godotBin = process.env.GODOT_BIN || 'godot';
	const tempDir = path.join(process.cwd(), 'temp_projects', `project_${Date.now()}`);
	const buildDir = path.join(process.cwd(), 'build');

	try {
		// 1. Create directory structure
		if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
		if (!fs.existsSync(path.join(tempDir, 'Scripts'))) fs.mkdirSync(path.join(tempDir, 'Scripts'));
		if (!fs.existsSync(path.join(tempDir, 'Scenes'))) fs.mkdirSync(path.join(tempDir, 'Scenes'));
		if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir);

		// 2. Write files
		const files = GET_PROJECT_FILES(storyData);
		for (const [name, content] of Object.entries(files)) {
			fs.writeFileSync(path.join(tempDir, name), content);
		}

		// 3. Run Godot Export
		console.log(`Starting Godot export in ${tempDir}...`);
		const { stdout, stderr } = await execPromise(
			`"${godotBin}" --headless --path "${tempDir}" --export-release "Web" "${path.join(buildDir, 'index.html')}"`
		);

		console.log("Godot Stdout:", stdout);
		if (stderr) console.error("Godot Stderr:", stderr);

		return { success: true, buildPath: '/build/index.html' };
	} catch (error) {
		console.error("Automation Error:", error);
		throw error;
	} finally {
		// Cleanup temp project (disable for debugging if needed)
		// if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true });
	}
};

/**
 * Generates a Godot 4 project as a zip archive stream.
 */
export const generateGodotProjectZip = (storyData) => {
	const archive = archiver('zip', {
		zlib: { level: 9 }
	});

	const files = GET_PROJECT_FILES(storyData);
	for (const [name, content] of Object.entries(files)) {
		archive.append(content, { name });
	}

	archive.finalize();
	return archive;
};
