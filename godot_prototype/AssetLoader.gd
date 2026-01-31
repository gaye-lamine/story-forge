extends Node
# AssetLoader.gd - Async URL Content Loader

static func load_img(url: String, node: TextureRect):
	if url.is_empty(): return
	var http = HTTPRequest.new()
	node.add_child(http)
	http.request(url)
	var res = await http.request_completed
	if res[1] == 200:
		var img = Image.new()
		# Try JPG then PNG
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
