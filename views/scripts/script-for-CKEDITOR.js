window.onload = function() {
    textAreaAJAX()
    $("#button-edit-description").on('click', (function() {
        $("#value-edit-description").toggle("div-none");
        $("#form-edit-description").toggle("div-none");
        textAreaAJAX()
    }));
    $("#form-for-update-subject").submit(function() {
    })


}

function textAreaAJAX() {
    var editor = CKEDITOR.instances.addSubjectEditor;
    $('#testSpanForTextArea').html( editor.getData() )
}