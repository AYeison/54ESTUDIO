(function(){
        let load = document.getElementById('load-sol');
    
        window.addEventListener('load', function(){
               
                load.classList.toggle('loaded-sol');

                setTimeout(function(){
                    load.classList.toggle('d-none');
                    document.body.classList.toggle('in-load');
                },500)

        });

})();