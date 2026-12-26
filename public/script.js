document.addEventListener( 'DOMContentLoaded', () => {
    document.querySelector( '#submit' ).onclick = submit;
    document.querySelector( '#file' ).onchange = disenable;
} );

function disenable( evt ) {
    const file = evt.target.files[ 0 ];
    document.querySelectorAll( '.result section' ).forEach( el => el.classList.remove( 'valid', 'invalid' ) );
    document.querySelector( '#submit' ).disabled = !file;
}

function submit( evt ) {
    let xhr;
    let formData;
    const form = evt.target.closest( 'form' );
    const fileInput = form.querySelector( '#file' );
    const file = fileInput.files[ 0 ];

    if ( file ) {
        xhr = new window.XMLHttpRequest();
        formData = new window.FormData();
        formData.append( fileInput.name, file );
        xhr.open( 'POST', form.action );

        xhr.onload = () => {
            if ( xhr.status === 200 && fileInput.files[ 0 ] === file ) {
                handleResponse( xhr.response );
            } else if ( xhr.status !== 200 ) {
                console.error( `Request failed.  Returned status of ${xhr.status}` );
            }
            form.classList.remove( 'busy' );
        };
        xhr.responseType = 'json';
        xhr.send( formData );
        form.classList.add( 'busy' );
        document.querySelector( '#submit' ).disabled = true;
    }

    return false;
}

function handleResponse( response ) {
    [ 'enketo', 'odk' ].forEach( validator => {
        const result = response[ validator ];
        if ( result ) {
            renderResult( document.querySelector( `.result__${validator}` ), result.errors, createMessage( result ), result.version, result.duration );
        }
    } );
}

function createMessage( result ) {
    if ( !result ) {
        return '';
    }
    let message = result.warnings && result.warnings.length ? [ 'Warnings:' ].concat( result.warnings ).concat( '\n\n' ).join( '\n\n' ) : '';
    message += result.errors && result.errors.length ? [ 'Errors:' ].concat( result.errors ).join( '\n\n' ) : '';

    return message;
}

function renderResult( el, errors, content, version, duration ) {
    if ( !el ) {
        return;
    }
    const invalid = errors && errors.length;
    el.classList.remove( 'valid', 'invalid' );
    el.classList.add( invalid ? 'invalid' : 'valid' );
    el.querySelector( 'pre' ).textContent = content + ( invalid ? '' : 'XForm is valid!' );
    el.querySelector( '.version' ).textContent = version ? ` (v${version})` : '';
    el.querySelector( 'footer' ).textContent = duration ? `validation time: ${Math.round( duration / 10 ) / 100} seconds` : '';
}
